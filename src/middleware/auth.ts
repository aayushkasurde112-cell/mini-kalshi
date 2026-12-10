import { type Request, type Response, type NextFunction } from "express";
import jwt from "jsonwebtoken";

export function auth(req: Request, res: Response, next: NextFunction) {
  try{
    const token = req.headers.authorization?.split(" ")[1]
    if(!token){
        return res.status(500).json({
            message : "Unverified"
        });
    }try{
        const verifiedUser = jwt.verify(token, process.env.JWT_SECRET!);
        if(typeof verifiedUser == "string" || !verifiedUser.userId){
            return res.status(500).json({
                message : "Unverified"
            });
        }
        req.userId = verifiedUser.userId;
        next();

    }catch(error){
        return res.status(500).json({
            message : "Unverified"
        });

    }
  }catch(error){
    return res.status(500).json({
        message : "Internal Server Error"
    });
  }
}