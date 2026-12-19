
const Notification = require("../models/Notification");



const getMyNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ recipient: req.user?._id })
      .populate("actor", "name avatar")
      .populate("post", "title")
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json(notifications);
  } catch (error) {
    res.status(500).json({
      message: "Error al obtener mis notificaciones",
      error: error.message,
    });
  }
};

const markAsRead = async (req, res) => {
  try {
    const {id} = req.params;
    const notification = await Notification.findOneAndUpdate(
        { _id: id, recipient: req.user._id },
        { isRead: true },
        { new: true }
      )
        .populate("actor", "name avatar")
        .populate("post", "title");

      if (!notification) {
        return res.status(404).json({message: "Notificacion no encontrada"})
      }

    res.status(200).json(notification);
  } catch (error) {
    res.status(500).json({
      message: "Error al obtener las notificaciones",
      error: error.message,
    });
  }
};

const markAllAsRead = async (req, res) => {
  try {
    await Notification.updateMany(
        { recipient: req.user._id, isRead: false },
        { isRead: true }
      );
      res.status(200).json({ message: "Notificaciones marcadas como leídas" });
  } catch (error) {
    res.status(500).json({
      message: "Error al obtener las notificaciones",
      error: error.message,
    });
  }
};

const deleteReadNotifications = async (req, res) => {
  try {
    await Notification.deleteMany(
        { recipient: req.user._id, isRead: true },
      );
      res.status(200).json({ message: "Notificaciones eliminadas correctamente" });
  } catch (error) {
    res.status(500).json({
      message: "Error al obtener las notificaciones",
      error: error.message,
    });
  }
};

module.exports = {
  getMyNotifications,
  markAsRead,
  markAllAsRead,
  deleteReadNotifications
};
