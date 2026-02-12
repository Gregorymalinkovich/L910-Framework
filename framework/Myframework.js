const http = require('http');
const EventEmitter = require('events');

class MyFramework {
    constructor() {
        this.emitter = new EventEmitter();
        this.middlewares = [];
        this.server = this._createServer();
    }

    use(middleware) {
        this.middlewares.push(middleware);
    }

    get(path, handler) { this.emitter.on(`GET:${path}`, handler); }
    post(path, handler) { this.emitter.on(`POST:${path}`, handler); }
    put(path, handler) { this.emitter.on(`PUT:${path}`, handler); }
    patch(path, handler) { this.emitter.on(`PATCH:${path}`, handler); }
    delete(path, handler) { this.emitter.on(`DELETE:${path}`, handler); }

    _createServer() {
        return http.createServer((req, res) => {

            res.status = function(code) {
                this.statusCode = code;
                return this;
            };

           res.json = function(data) {
    this.setHeader('Content-Type', 'application/json; charset=utf-8');
    this.end(JSON.stringify(data, null, 2));
    return this;
};

            res.send = function(data) {
                if (typeof data === 'object') {
                    this.json(data);
                } else {
                    this.setHeader('Content-Type', 'text/plain');
                    this.end(String(data));
                }
                return this;
            };

            let body = '';
            req.on('data', (chunk) => {
                body += chunk.toString();
            });

            req.on('end', () => {
                try {
                    req.body = body ? JSON.parse(body) : {};

                    const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
                    let path = parsedUrl.pathname;
                    
                    if (path.length > 1 && path.endsWith('/')) {
                        path = path.slice(0, -1);
                    }

                    req.query = Object.fromEntries(parsedUrl.searchParams);
                    req.params = this._parseParams(path, req.method);

                    let index = 0;
                    const next = () => {
                        if (index < this.middlewares.length) {
                            try {
                                this.middlewares[index++](req, res, next);
                            } catch (err) {
                                this._handleError(err, req, res);
                            }
                        } else {
                            try {
                                const eventName = `${req.method}:${path}`;
                                const emitted = this.emitter.emit(eventName, req, res);
                                
                                if (!emitted) {
                                    res.status(404).json({
                                        error: 'Маршрут не найден',
                                        message: `Нет обработчика для ${req.method} ${path}`
                                    });
                                }
                            } catch (err) {
                                this._handleError(err, req, res);
                            }
                        }
                    };
                    next();

                } catch (err) {
                    this._handleError(err, req, res);
                }
            });

            req.on('error', (err) => {
                this._handleError(err, req, res);
            });
        });
    }

    _parseParams(path, method) {
        const params = {};
        
        try {
            const routes = Array.from(this.emitter.eventNames())
                .filter(name => name.startsWith(`${method}:`))
                .map(name => name.split(':')[1]);

            const pathParts = path.split('/').filter(Boolean);

            for (const route of routes) {
                const routeParts = route.split('/').filter(Boolean);
                
                if (routeParts.length !== pathParts.length) continue;

                let match = true;
                const routeParams = {};

                for (let i = 0; i < routeParts.length; i++) {
                    if (routeParts[i].startsWith(':')) {
                        const paramName = routeParts[i].slice(1);
                        routeParams[paramName] = pathParts[i];
                    } else if (routeParts[i] !== pathParts[i]) {
                        match = false;
                        break;
                    }
                }

                if (match) {
                    Object.assign(params, routeParams);
                    break;
                }
            }
        } catch (err) {
            console.error('Ошибка парсинга params:', err);
        }

        return params;
    }

    _handleError(err, req, res) {
        console.error('Ошибка сервера:', err);
        
        if (res.status && typeof res.status === 'function') {
            res.status(500).json({
                error: 'Внутренняя ошибка сервера',
                message: err.message,
                timestamp: new Date().toISOString()
            });
        } else {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({
                error: 'Внутренняя ошибка сервера',
                message: err.message,
                timestamp: new Date().toISOString()
            }, null, 2));
        }
    }

    listen(port, callback) {
        this.server.listen(port, callback);
    }
}

module.exports = MyFramework;