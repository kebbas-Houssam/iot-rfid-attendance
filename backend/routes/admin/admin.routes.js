import {Router} from 'express'
import { addPerson} from './addPerson.js'
import { deletePerson } from './deletePerson.js'
import { editPerson } from './editPerson.js'
import { getPerson } from './getPerson.js'
import { getAll } from './getAll.js'
import { getSessions } from './getSessions.js'
import { getDashboardData } from './getStatistics.js'
import { getNotifications } from './getNotifications.js'
import { getNotificationsNum } from './getNotifsNum.js'
import { zeroNotification } from './zeroNotification.js'
const adminRoutes= Router()
adminRoutes.post('/addPerson',addPerson)
adminRoutes.delete('/deletePerson/:id',deletePerson)
adminRoutes.put('/editPerson/:id',editPerson)
adminRoutes.get('/getAll', getAll)
adminRoutes.get('/person/:id',getPerson)
adminRoutes.get('/getSessions',getSessions)
adminRoutes.get('/getStatistics', getDashboardData)
adminRoutes.get('/getNotifications',getNotifications)
adminRoutes.get('/getNotificationsNum', getNotificationsNum)
adminRoutes.post('/zeroNotifs',zeroNotification)
export default adminRoutes