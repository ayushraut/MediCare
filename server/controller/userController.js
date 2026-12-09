import User from "../model/userModel.js"

// Create Users POST

export const create = async(req,res)=>{
    try{

        const newUser = new User(req.body);
        const {email} = newUser;

        const userExist = await User.findOne({email})
        if(userExist){
            return res.status(400).json({message:"User Already Exists..."})
        }
        const savedData = await newUser.save()
        res.status(200).json(savedData)

    }catch(err){
        res.status(500).json({errorMessage:err.message})
    }
}

// Get Users

export const getAllUsers = async(req,res) =>{
    try{

        const userData = await User.find();
        if(!userData || userData?.length === 0){
            return res.status(404).json({message:"User Data not Found"})
        }
        res.status(200).json(userData)

    }catch(err){
        res.status(500).json({errorMessage:err.message})
    }
}

// Get Users By ID

export const getUserById = async(req,res) =>{ 
  
    
}

// Update User

export const updateUser = async(req,res) =>{
      try{
        const id = req.params.id;
        const userExist = await User?.findById(id)
        if(!userExist){
            return res.status(404).json({message:"User Not Found"})
        }
        const updateData = await User.findByIdAndUpdate(id,req.body,{
            new:true
        })
        res.status(200).json(updateData)
    }catch(err){
        res.status(500).json({errorMessage:err.message})
    }
}

// Delete user

export const deleteUser = async() =>{
          try{
        const id = req.params.id;
        const userExist = await User?.findById(id)
        if(!userExist){
            return res.status(404).json({message:"User Not Found"})
        }
        await User.findByIdAndDelete(id)
        res.status(200).json({message:"User Deleted Successfully"})
       
        
    }catch(err){
        res.status(500).json({errorMessage:err.message})
    }
}

