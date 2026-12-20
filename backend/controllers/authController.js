const User = require("../models/User");
const generateToken = require("../utils/generateToken");
const { OAuth2Client } = require("google-auth-library");
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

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
      user,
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
      user,
      token: generateToken(user),
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Credenciales inválidas", error: error.message });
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
      console.error("Error verificando la credencial de Google:", error.message);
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
      user,
      token: generateToken(user),
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error al iniciar sesión con Google", error: error.message });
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
  res.json(req.user);
};

module.exports = {
  register,
  login,
  googleLogin,
  uploadAvatar,
  getMe,
  updateProfile,
  toggleFollow,
  getAuthorProfile,
};
