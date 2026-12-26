const User = require("../models/User");
const crypto = require("crypto");
const generateToken = require("../utils/generateToken");
const { OAuth2Client } = require("google-auth-library");
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const sendEmail = require("../utils/sendEmail");

const formatUser = (user) => {
  const userObject = user.toObject();
  userObject.hasPassword = !!userObject.password;
  delete userObject.password;
  delete userObject.resetPasswordToken;
  delete userObject.resetPasswordExpires;
  return userObject;
};

const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "Por favor, rellene todos los campos" });
    }

    const exist = await User.findOne({ email: email.toLowerCase().trim() });
    if (exist) {
      return res.status(400).json({ message: "Ese email ya está registrado" });
    }

    const user = await User.create({ name, email, password });
    res.status(201).json({
      message: "Usuario creado satisfactoriamente!",
      user: formatUser(user),
      token: generateToken(user),
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error en el registro", error: error.message });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { name, bio, title } = req.body;

    if (name !== undefined && !name.trim()) {
      return res
        .status(400)
        .json({ message: "El nombre no puede estar vacio" });
    }

    const user = req.user;

    if (name !== undefined) user.name = name.trim();
    if (bio !== undefined) user.bio = bio;
    if (title !== undefined) user.title = title;

    const updated = await user.save();

    res.status(200).json({
      message: "Perfil actualizado satisfactoriamente!",
      user: updated,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error al actualizar el perfil", error: error.message });
  }
};

const changePassword = async (req, res) => {
  try {
    const { password, newPassword, confirmPassword } = req.body;

    if (
      !newPassword ||
      !newPassword.trim() ||
      !confirmPassword ||
      !confirmPassword.trim()
    ) {
      return res
        .status(400)
        .json({ message: "Los campos no pueden estar vacios" });
    }

    if (newPassword.length < 6) {
      return res
        .status(400)
        .json({ message: "La contraseña debe tener al menos 6 caracteres" });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ message: "Las contraseñas no coinciden" });
    }
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    if (
      user.password &&
      (!password || !(await user.comparePassword(password)))
    ) {
      return res.status(401).json({ message: "Las credenciales no coinciden" });
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({
      message: "Contraseña cambiada satisfactoriamente!",
    });
  } catch (error) {
    res.status(500).json({
      message: "Error al cambiar la contraseñas",
      error: error.message,
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Por favor, rellene todos los campos" });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "Credenciales inválidas" });
    }

    res.status(201).json({
      message: "Bienvenido!!",
      user: formatUser(user),
      token: generateToken(user),
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Credenciales inválidas", error: error.message });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res
        .status(400)
        .json({ message: "Por favor, introduzca un correo" });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (user) {
      const token = crypto.randomBytes(32).toString("hex");
      user.resetPasswordToken = crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");
      user.resetPasswordExpires = Date.now() + 30 * 60 * 1000;
      await user.save();
      const resetUrl = `http://localhost:5173/reset-password/${token}`;
      try {
        await sendEmail({
          to: user.email,
          subject: "Restablece tu contraseña - Filadelfia Blog",
          html: `<p>Hola ${user.name},</p>
                 <p>Pediste restablecer tu contraseña. Haz clic en el enlace:</p>
                 <p><a href="${resetUrl}">Restablecer contraseña</a></p>
                 <p>El enlace caduca en 30 minutos. Si no fuiste tú, ignora este correo.</p>`,
        });
      } catch (error) {
        console.error(
          "Error enviando el correo de restablecimiento:",
          error.message,
        );
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        await user.save();
      }
    }

    res.status(200).json({
      message: "Correo enviado correctamente",
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error al enviar el correo", error: error.message });
  }
};

const resetPassword = async (req, res) => {
  const token = req.params.token;
  try {
    const { newPassword, confirmPassword } = req.body;

    if (
      !newPassword ||
      !newPassword.trim() ||
      !confirmPassword ||
      !confirmPassword.trim()
    ) {
      return res.status(400).json({ message: "Por favor, rellene los campos" });
    }

    if (newPassword.length < 6) {
      return res
        .status(400)
        .json({ message: "La contraseña debe tener al menos 6 caracteres" });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ message: "Las contraseñas no coinciden" });
    }

    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");
    
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now()},
    });
    
    
    if (!user) {
      return res
        .status(400)
        .json({ message: "El enlace no es válido o ya caducó" });
    }

    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();
    res.status(200).json({
      message: "Contraseña cambiada correctamente",
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error al restablecer la contraseña", error: error.message });
  }
};

const googleLogin = async (req, res) => {
  try {
    const { credential } = req.body;

    if (!credential) {
      return res.status(400).json({ message: "Falta la credencial de Google" });
    }

    let payload;
    try {
      const ticket = await googleClient.verifyIdToken({
        idToken: credential,
        audience: process.env.GOOGLE_CLIENT_ID,
      });
      payload = ticket.getPayload();
    } catch (error) {
      console.error(
        "Error verificando la credencial de Google:",
        error.message,
      );
      return res.status(401).json({ message: "Credencial de Google inválida" });
    }

    if (!payload.email_verified) {
      return res
        .status(401)
        .json({ message: "El correo de Google no está verificado" });
    }

    const email = payload.email.toLowerCase().trim();

    let user = await User.findOne({ googleId: payload.sub });

    if (!user) {
      user = await User.findOne({ email });
      if (user) {
        user.googleId = payload.sub;
        await user.save();
      }
    }

    if (!user) {
      user = await User.create({
        name: payload.name,
        email,
        googleId: payload.sub,
        avatar: payload.picture || "",
      });
    }

    res.status(200).json({
      message: "Bienvenido!!",
      user: formatUser(user),
      token: generateToken(user),
    });
  } catch (error) {
    res.status(500).json({
      message: "Error al iniciar sesión con Google",
      error: error.message,
    });
  }
};

const uploadAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No se envió ninguna imagen" });
    }

    req.user.avatar = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;

    await req.user.save();
    res.json({ message: "Avatar actualizado", user: req.user });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error al subir el avatar", error: error.message });
  }
};

const toggleFollow = async (req, res) => {
  try {
    const targetId = req.params.id;
    const myId = req.user._id;

    if (targetId.toString() === myId.toString()) {
      return res.status(400).json({ message: "No puedes seguirte a ti mismo" });
    }

    const target = await User.findById(targetId);
    if (!target) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    const alreadyFollowing = target.followers.some(
      (id) => id.toString() === myId.toString(),
    );

    const update = alreadyFollowing
      ? { $pull: { followers: myId } }
      : { $addToSet: { followers: myId } };

    const myUpdate = alreadyFollowing
      ? { $pull: { following: targetId } }
      : { $addToSet: { following: targetId } };

    await User.findByIdAndUpdate(targetId, update);
    await User.findByIdAndUpdate(myId, myUpdate);

    res.status(200).json({
      isFollowing: !alreadyFollowing,
      followersCount: alreadyFollowing
        ? target.followers.length - 1
        : target.followers.length + 1,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error al seguir al usuario", error: error.message });
  }
};

const getAuthorProfile = async (req, res) => {
  try {
    const author = await User.findById(req.params.id)
      .select("-password")
      .populate("following", "name avatar bio title followers")
      .populate("followers", "name avatar bio title");

    if (!author) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }
    res.status(200).json(author);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error al obtener el autor", error: error.message });
  }
};

const getMe = async (req, res) => {
  const user = await User.findById(req.user._id);
  res.json(formatUser(user));
};

module.exports = {
  register,
  login,
  forgotPassword,
  changePassword,
  googleLogin,
  uploadAvatar,
  getMe,
  resetPassword,
  updateProfile,
  toggleFollow,
  getAuthorProfile,
};
