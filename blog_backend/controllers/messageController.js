import Message from '../models/Message.js';

/**
 * Creates a new contact message. Input is validated by messageValidation.
 */
export const createMessage = async (request, response) => {
  try {
    const { firstName, lastName, email, phoneNumber, message } = request.body;
    await Message.create({ firstName, lastName, email, phoneNumber, message });
    return response.status(201).json({ message: 'Message saved successfully' });
  } catch (error) {
    console.error('Message creation error:', error);
    return response.status(500).json({ message: 'Failed to save message' });
  }
};
