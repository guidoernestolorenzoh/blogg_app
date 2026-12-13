const Contact = require("../models/Contact");

const createContactMessage = async (req, res) => {
  try {
    const { name, email, message } = req.body;

    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      return res
        .status(400)
        .json({ message: "Por favor, rellene todos los campos" });
    }

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({ message: "Ese email no esta correcto" });
    }

    const contactUs = await Contact.create({ name, email, message });

    res.status(201).json({
      message: "Su mensaje ha sido enviado correctamente!!",
      contactUs,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error al enviar el mensaje", error: error.message });
  }
};

module.exports = { createContactMessage };
