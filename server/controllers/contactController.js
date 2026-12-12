const Contact = require("../models/Contact");

const getContacts = async (req, res) => {
  try {
    const contacts = await Contact.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json(contacts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const addContact = async (req, res) => {
  try {
    const { replaceExisting, ...contactData } = req.body;
    const phone = String(contactData.phone || "").trim();

    const existingContact = await Contact.findOne({
      userId: req.userId,
      phone,
    });

    if (existingContact && !replaceExisting) {
      return res.status(409).json({
        duplicate: true,
        message: "This phone number already exists.",
        existingContact,
      });
    }

    if (existingContact && replaceExisting) {
      const updatedContact = await Contact.findOneAndUpdate(
        { _id: existingContact._id, userId: req.userId },
        contactData,
        { new: true, runValidators: true }
      );

      return res.json({
        replaced: true,
        message: "Existing contact updated successfully.",
        contact: updatedContact,
      });
    }

    const newContact = await Contact.create({
      ...contactData,
      userId: req.userId,
    });

    res.status(201).json(newContact);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const updateContact = async (req, res) => {
  try {
    const updatedContact = await Contact.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      req.body,
      { new: true, runValidators: true }
    );

    if (!updatedContact) {
      return res.status(404).json({ message: "Contact not found." });
    }

    res.json(updatedContact);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const deleteContact = async (req, res) => {
  try {
    const deletedContact = await Contact.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId,
    });

    if (!deletedContact) {
      return res.status(404).json({ message: "Contact not found." });
    }

    res.json({ message: "Contact deleted successfully." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getContacts, addContact, updateContact, deleteContact };