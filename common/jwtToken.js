const jwt = require('jsonwebtoken');
require('dotenv').config();

const secret = process.env.JWT_SECRET;
if(!secret || secret === 'Your_JWT_Secret'){
    throw new Error('Set JWT_SECRET in .env to a long random value.');
}

const signToken = (idu) => {
    return jwt.sign({idu},secret,{expiresIn:300});
}

const verifyToken = (req,res,next) => {
    const token = req.headers['token'];
    if(!token){
        return res.json({"Result":"Token is missing."});
    }else{
        jwt.verify(token,secret,(err,decoded) => {
            if(err){
                res.json({"Result":err});
            }else{
                req.decoded = decoded;
                next();
            }
        })
    }
}

module.exports = {
    signToken,
    verifyToken
}