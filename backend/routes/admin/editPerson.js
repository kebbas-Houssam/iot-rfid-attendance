import { prismaClient } from "../../index.js";

export const editPerson = async (req, res) => {
    try {
      const { id } = req.params;
      const { firstName,lastName, rfId, role, authorized } = req.body;
  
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
  
      // Update the person's details in the database
      const updatedPerson = await prismaClient.person.update({
        where: {
          id: parseInt(id),
        },
        data: {
          firstName: firstName || person.firstName,
          lastName: lastName || person.lastName,
          rfId: rfId || person.rfId,
          role: role || person.role,
          authorized: authorized !== undefined ? authorized : person.authorized,
        },
      });
  
      // Return the updated person
      res.json(updatedPerson);
    } catch (error) {
      console.error('Error updating person:', error);
      res.status(500).json({ error: 'Failed to update person' });
    }
  }