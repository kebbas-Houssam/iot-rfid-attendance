import {Router} from 'express'
import { authenticatePerson } from './authenticatePerson.js'

const authRoutes= Router()
authRoutes.post('/authenticatePerson',authenticatePerson)

export default authRoutes