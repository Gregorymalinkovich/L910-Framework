module.exports = (req, res, next) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} ${req.url}`);
    
    if (Object.keys(req.query).length) {
        console.log('  Query:', req.query);
    }
    if (Object.keys(req.params).length) {
        console.log('  Params:', req.params);
    }
    if (Object.keys(req.body || {}).length) {
        console.log('  Body:', req.body);
    }
    
    next();
};