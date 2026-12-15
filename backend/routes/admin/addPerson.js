import { prismaClient } from "../../index.js";
import { Prisma } from "@prisma/client";
import { pusher } from '../../pusher.js'

export const addPerson = async (req, res) => {
  try {
    const { firstName, lastName, rfId, role } = req.body;

    // Start a transaction
    const transaction = await prismaClient.$transaction(async (tx) => {
      // Create a new person in the database
      const newPerson = await tx.person.create({
        data: {
          firstName,
          lastName,
          rfId,
          role: role,
        },
      });

      // Update the status of all notifications with the same rfId to 'added'
      await tx.notification.updateMany({
        where: {
          rfId,
        },
        data: {
          status: 'added',
        },
      });
      await pusher.trigger('personUpdate', 'personUpdate', { newPerson })

      return newPerson;
    });

    res.status(201).json(transaction);
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      // This error code indicates a duplicate key violation
      return res.status(400).json({ error: 'RFID already exists' });
    }
    console.error('Error adding person:', error);
    res.status(500).json({ error: 'Failed to add person' });
  }
};