const{validationResult}= require('express-validator');
const AppError= require('../utils/AppError');

function validate(req,res,next){
    const errors= validationResult(req).array({onlyFirstError:true});

       if (errors.length > 0) {
        throw new AppError(400, errors.map((e) => e.msg).join(', '));

    }
    next();
}

module.exports=validate;
