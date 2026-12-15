import { prismaClient } from "../../index.js";

export const deletePerson = async (req, res) => {
    try {
      const { id } = req.params;
  
      // Find the person with the given ID in the database
      const person = await prismaClient.person.findUnique({
        where: {
          id: parseInt(id),
        },
      });
  
      if (!person) {
        // If person with the given ID does not exist, return 404 Not Found
        return res.status(404).json({ error: 'Person not found' });
      }
  
      // Delete the person from the database
      await prismaClient.person.delete({
        where: {
          id: parseInt(id),
        },
      });
  
      // Return success message
      res.status(200).json({ message: 'Person deleted successfully' });
    } catch (error) {
      console.error('Error deleting person:', error);
      res.status(500).json({ error: 'Failed to delete person' });
    }
  }