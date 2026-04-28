import { NextFunction, Request, Response } from "express";
import { ValidationChain, validationResult } from "express-validator";
import mongoose, { Model, Document } from "mongoose";
import { RoleEnum } from "../types";
import { getModelByRole, removeFile } from "../constants/lib";
import { NotFoundError, BadRequest } from "../customErrors";

// Extend Express Request type
declare module 'express' {
  interface Request {
    prevObject?: any;
    resource?: Document;
  }
}

export const validate = (validationChain: ValidationChain[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      await Promise.all(
        validationChain.map((validation) => validation.run(req))
      );
      const errors = validationResult(req);

      if (errors.isEmpty()) {
        next();
        return;
      }

      await removeFile(req.file);

      const msg = errors
        .array()
        .map((err) => err.msg)
        .join("\n");

      return res.status(400).json({ msg });
    } catch (error: any) {
      await removeFile(req.file);

      res.status(500).json({ msg: error.message });
    }
  };
};

export const dbDelete = (model: Model<any>) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const result = await model.findById(id);
      if (result) {
        req.prevObject = result;
        await result.deleteOne();
        next();
        return;
      }
      return res
        .status(404)
        .json({ msg: `${model.modelName} with id : ${id} not found` });
    } catch (error: any) {
      res.status(500).json({ msg: error.message });
    }
  };
};

export const dbUserDelete = (isQuery = false) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      let role = null;

      if (isQuery) {
        role = (req.query as any).role;
      } else {
        role = (req.body as any).role;
      }

      const modelToUse = getModelByRole(role);

      if (!modelToUse) {
        return res.status(400).json({ msg: "Invalid role" });
      }

      const result = await modelToUse.findById(id);

      if (result) {
        req.prevObject = result;
        await result.deleteOne();
        next();
        return;
      }

      return res.status(404).json({ msg: `${role} with id : ${id} not found` });
    } catch (error: any) {
      res.status(500).json({ msg: error.message });
    }
  };
};

export const dbCheck = (model: Model<any>) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;

      const result = await model.findById(id);

      if (result) {
        req.prevObject = result;
        next();
        return;
      }

      await removeFile(req.file);

      return res
        .status(404)
        .json({ msg: `${model.modelName} with id : ${id} not found` });
    } catch (error: any) {
      await removeFile(req.file);
      res.status(500).json({ msg: error.message });
    }
  };
};

export const dbCheckBody = (
  model: Model<any>,
  keyToCheck: string | Array<string>
) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      let result = null;

      const key = (req.body as any)[keyToCheck as string] as string;

      if (Array.isArray(keyToCheck)) {
        const keysToCheck = keyToCheck.map((key) => {
          return { [key]: (req.body as any)[key] };
        });

        result = await model.findOne({ $or: keysToCheck });
      } else {
        result = await model.findOne({ [keyToCheck]: key });
      }

      if (!result) {
        next();
        return;
      }
      if (Array.isArray(keyToCheck)) {
        return res.status(404).json({
          msg: `${model.modelName} same ${keyToCheck.join(
            ", "
          )} already exists`,
        });
      }
      return res.status(404).json({
        msg: `${model.modelName} with ${keyToCheck} : ${key} already exists`,
      });
    } catch (error: any) {
      res.status(500).json({ msg: error.message });
    }
  };
};

export const dbCheckBodyUpdate = (model: Model<any>, keyToCheck: string) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      // this is for update
      const { id } = req.params;

      const key = (req.body as any)[keyToCheck];

      const result = await model.findOne({ [keyToCheck]: key });

      // we are checking if the result is the same as the id
      // if same we are allowing the update
      // else we are sending the error
      if (!result || result._id.toString() === id) {
        next();
        return;
      }

      return res.status(404).json({
        msg: `${model.modelName} with ${keyToCheck} : ${key} already exists`,
      });
    } catch (error: any) {
      res.status(500).json({ msg: error.message });
    }
  };
};

export const dbUserCheck = (role: RoleEnum) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;

      const modelToUse = getModelByRole(role);

      if (!modelToUse) {
        return res.status(400).json({ msg: "Invalid role" });
      }

      const result = await modelToUse.findById(id);

      if (result) {
        next();
        return;
      }

      return res.status(404).json({ msg: `${role} with id : ${id} not found` });
    } catch (error: any) {
      res.status(500).json({ msg: error.message });
    }
  };
};

export const dbUserCheckV2 = (flip = false) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const { role, email } = req.body as any;

      const modelToUse = getModelByRole(role);

      if (!modelToUse) {
        return res.status(400).json({ msg: "Invalid role" });
      }

      let result;

      if (flip) {
        result = await modelToUse.findOne({ email });
      } else {
        result = await modelToUse.findById(id);
      }

      if (flip) {
        if (!result) {
          next();
          return;
        }
        return res
          .status(400)
          .json({ msg: `${role} with email : ${email} already exists` });
      }

      if (result) {
        next();
        return;
      }

      return res.status(404).json({ msg: `${role} with id : ${id} not found` });
    } catch (error: any) {
      res.status(500).json({ msg: error.message });
    }
  };
};

export const checkOwnership = (model: Model<any>, userIdField: string = 'userId') => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const { _id: userId } = req.user as any;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new NotFoundError('Invalid ID format');
      }

      const resource = await model.findOne({
        _id: id,
        [userIdField]: userId
      });

      if (!resource) {
        throw new NotFoundError('Resource not found or access denied');
      }

      // Attach resource to request for use in controller
      req.resource = resource;
      next();
    } catch (error) {
      next(error);
    }
  };
};

export const validateObjectId = (paramName: string = 'id') => {
  return (req: Request, res: Response, next: NextFunction) => {
    const id = req.params[paramName];

    if (!id) {
      throw new BadRequest(`${paramName} is required`);
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new BadRequest(`Invalid ${paramName} format`);
    }

    next();
  };
};

export const checkAdmin = (req: Request, res: Response, next: NextFunction) => {
  const { role } = req.user as any;

  if (role !== RoleEnum.ADMIN) {
    throw new NotFoundError('Access denied. Admin role required.');
  }

  next();
};

export const checkUser = (req: Request, res: Response, next: NextFunction) => {
  const { role } = req.user as any;

  if (role !== RoleEnum.INFLUENCER) {
    throw new NotFoundError('Access denied. User role required.');
  }

  next();
};

export const validateFileUpload = (
  allowedTypes: string[] = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'],
  maxSize: number = 5 * 1024 * 1024 // 5MB default
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.file) {
      return next(); // File is optional in some cases
    }

    // Check file type
    if (!allowedTypes.includes(req.file.mimetype)) {
      throw new BadRequest(
        `Invalid file type. Allowed types: ${allowedTypes.join(', ')}`
      );
    }

    // Check file size
    if (req.file.size > maxSize) {
      throw new BadRequest(
        `File size exceeds limit of ${maxSize / (1024 * 1024)}MB`
      );
    }

    next();
  };
};


