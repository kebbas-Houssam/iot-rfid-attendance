import { prismaClient } from "../../index.js";
import { pusher } from '../../pusher.js'

export const authenticatePerson = async (req, res) => {
  try {
    const { rfId } = req.body;

    // Find the person with the given RFID in the database
    const person = await prismaClient.person.findUnique({
      where: {
        rfId,
      },
    });

    if (person) {
      const lastSession = await prismaClient.session.findFirst({
        where: {
          personId: person.id// Replace personId with the specific ID of the person
        },
        orderBy: {
          id: 'desc' // Order by startedAt in descending order
        }
      });
      if (lastSession && lastSession.endedAt == null) {
       const session = await prismaClient.session.update({
          where: {
            id: lastSession.id // Update the last session by its ID
          },
          data: {
            endedAt: new Date()
          }
        });
        await pusher.trigger('sessionsUpdate', 'sessionsUpdate', { session })

        res.status(200).json({ message: 'Thank You For Attending ' + person.firstName });

      } else {

       const session =  await prismaClient.session.create({
          data: {
            personId: person.id // Associate the session with the person by their ID
          }
        });
        await pusher.trigger('sessionsUpdate', 'sessionsUpdate', { session })

        res.status(200).json({ message: 'Welcome ' + person.firstName });


      }
    } else {

      const notification = await prismaClient.notification.create({
        data: {
          rfId: rfId
        }
      });

      const existingRow = await prismaClient.notificationsnum.findFirst();

      if (existingRow) {
        // If a row exists, update the number field
        await prismaClient.notificationsnum.update({
          where: { id: existingRow.id },
          data: { number: existingRow.number + 1 }
        });
      } else {
        // If no row exists, create a new row with number set to 1
        await prismaClient.notificationsnum.create({
          data: { number: 1 }
        });
      }

      await pusher.trigger('newMember', 'newMember', { notification })

      res.status(401).json({ message: 'Unauthorized' });
    }
  } catch (error) {
    console.error('Error authenticating person:', error);
    res.status(500).json({ error: 'Failed to authenticate person' });
  }
}