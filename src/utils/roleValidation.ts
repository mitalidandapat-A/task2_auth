import { NextFunction,Request,Response } from "express";
import { asyncWrapper } from "./asyncWrapper";
import { TokenPayload } from "../config/index.d";
import { unauthorizedResponse } from "../utils/response";

export const isAdmin = asyncWrapper(async(req:Request,res:Response,next:NextFunction)=>{
    const {role} = req.decode as TokenPayload;
    console.log('the role is:', role);
    if(role !== "admin"){
        return unauthorizedResponse(res,"Only admin can upload the KYC");
    }
    next();
})