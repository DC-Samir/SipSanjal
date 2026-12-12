export function errorHandler(err, req, res, next){
    if(err.type==="entity.parse.failed"){
        return res.status(400).json({message:"Invalid JSON in the request body"});
    }
    const status = err.status || 500;
    console.error(err);
    res.status(status).json({
        message:
            status < 500 || status === 503
                ? err.message
                : "Something went wrong on the server"
    });
}