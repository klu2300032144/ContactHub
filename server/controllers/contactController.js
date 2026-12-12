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
  const allowedFields = new Set([
    "name",
    "email",
    "phone",
    "address",
    "category",
    "favorite",
  ]);
  const body = req.body;

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({ message: "Invalid request body." });
  }

  const fields = Object.keys(body);
  if (!fields.length || fields.some((field) => !allowedFields.has(field))) {
    return res.status(400).json({ message: "Invalid or unsupported update fields." });
  }

  const updates = Object.fromEntries(fields.map((field) => [field, body[field]]));

  try {
    const updatedContact = await Contact.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      updates,
      { new: true, runValidators: true }
    );

    if (!updatedContact) {
      return res.status(404).json({ message: "Contact not found." });
    }

    res.json(updatedContact);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "A contact with this phone number already exists." });
    }

    if (error.name === "CastError" || error.name === "ValidationError") {
      return res.status(400).json({ message: "Invalid contact ID or update data." });
    }

    res.status(500).json({ message: "Unable to update contact." });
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