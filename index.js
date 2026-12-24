const express = require('express');
const app = express();
const bodyParser = require('body-parser');
const bcrypt = require('bcryptjs');
const db = require('./common/dbcon');
const jwt = require('./common/jwtToken');

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.post('/api/login', (req,res) => {
    db.query("select * from admin where username=?", [req.body.username],(err,rows) =>{
        if(err){
            return res.json({"Result":false,"Msg":"Bad request."});
        }
        if(rows.length===0){
            return res.json({"Result":false,"Msg":"Invalid Username/Password."});
        }
        bcrypt.compare(req.body.password,rows[0]["password"],(err,matched) =>{
            if(err){
                return res.json({"Result":false,"Msg":"Bad request."});
            }
            if(!matched){
                return res.json({"Result":false,"Msg":"Invalid Username/Password."});
            }
            const token = jwt.signToken(rows[0]["idadmin"]);
            return res.json({"Result":true,token});
        });
    });
});

app.get('/api/listNews',jwt.verifyToken,(req,res)=>{
    db.query("select * from news",(err,rows) =>{
         res.send(rows);
    })
});

app.post('/api/addNews',jwt.verifyToken,(req,res)=>{
    db.query("insert into news set title=?,post_date=NOW(),details=?,status=?",[req.body.title,req.body.details,req.body.status],(err,rows) =>{
        if(err){
            res.json({"Result":false,"Msg":"Error occured, please check with administrator."});
        }else{
            res.json({"Result":true,"Msg":"News added successfully."});
        }
    })
});

app.put('/api/updateNews',jwt.verifyToken,(req,res)=>{
    db.query("update news set title=?,details=?,status=? where id=?",[req.body.title,req.body.details,req.body.status,req.body.id],(err,rows) =>{
        if(err){
            res.json({"Result":false,"Msg":"Error occured, please check with administrator."});
        }else{
            if(rows.affectedRows>0){
                res.json({"Result":true,"Msg":"News updated successfully."});
            }else{
                res.json({"Result":false,"Msg":"Record not found."});
            }
            
        }
    })
});

app.delete('/api/deleteNews',jwt.verifyToken,(req,res)=>{
    db.query("delete from news where id=?",[req.body.id],(err,rows) =>{
        if(err){
            res.json({"Result":false,"Msg":"Error occured, please check with administrator."});
        }else{
            res.json({"Result":true,"Msg":"News deleted successfully."});
        }
    })
});

app.put('/api/changePassword',jwt.verifyToken,(req,res)=>{
    bcrypt.hash(req.body.password,10,(err,hash) =>{
        if(err){
            return res.json({"Result":false,"Msg":"Bad request."});
        }
        db.query("update admin set password=? where idadmin=?",[hash,req.decoded.idu],(err,rows) =>{
            if(err){
                res.json({"Result":false,"Msg":"Error occured, please check with administrator."});
            }else{
                if(rows.affectedRows>0){
                    res.json({"Result":true,"Msg":"Password updated successfully."});
                }else{
                    res.json({"Result":false,"Msg":"User not found."});
                }
            }
        });
    });
});

app.get('/',(req,res) => {
        res.json({"Result":"Invalid method called."});
});

const port = process.env.PORT || 3000
app.listen(port,()=>console.log(`Listening at ${port}...`));