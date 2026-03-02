const http = require('http'); //importando la librera http de node
//const { listen } = require('node:quic');

//TODO SON OBJECTOS EN JAVASCRIPT,CREAR INSTANCIA EN HTTP EL CREATSERVER; FUNCION FLECHA EL REQ Y RES; COLBACK
const server = http.createServer((req, res) => {
    res.writeHead(200,{//200 significa que todo esta bien
        "set-cookie": [
            "test=abc123",
            "nojs=true;HttpOnly",
            "mysite=only;SameSite=Strict",
            "everything=now;HttpOnly;Secure;SameSite=Strict",
            "duration=400days;Max-Age=34560000",
            "year=2026;Expires=Thu, 31 Dec 2026 23:59:59 GMT"]
    });
    res.end('Hola mundo!'); //Mostrar el mesanje
});

server.listen(3000, () => {//puerto 3000
    console.log('Listening on http://127.0.0.1:3000');//mostrar en consola
});
