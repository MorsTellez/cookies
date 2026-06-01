const express = require('express');
const crypto = require('crypto');
const cookieParser = require('cookie-parser');
//hasing de las contraseñas
const bcrypt = require('bcrypt');
const app = express();
const port = 3000;
const users = [];
const sessions = {};

const isValidPassword = function(password){
    //Longitud minima de 10 caracteres
    if(password.length < 10 ){
        return false;
    }
    //Contener una Mayuscula
    if (!/[A-Z]/.test(password)){
        return false;
    }
    //Contener al menos una minuscula
    if (!/[a-z]/.test(password)){
        return false;
    }
    //Contener al menos un número
    if (!/[0-9]/.test(password)){
        return false;
    }
    //Contener al menos un caracter especial
    if(!/[^A-Za-z0-9]/.test(password)){
        return false;
    }
    //Que un caracter no se repita mas de 3 veces consecutivas.
    if(/(.)\1{3,}/.test(password)){
        return false;
    }
    return true;
}

const createSession = function(req, res) {
    const userAgent  = req.get('user-agent');
    const sessionId = crypto.randomBytes(16).toString('base64url'); //cifrado con el randomByte, base64URL significa que en la red no genere problema por el +/ si no -_
    sessions[sessionId] = {userAgent};
    res.cookie('sessionId', sessionId);
    return sessionId;
};

const getSessionId = function(req, res) {
    return req.cookies['sessionId'] || createSession(req, res);
}

const getSessionData = function(req, res) {
    let sessionId = req.cookies['sessionId'] || undefined;
    if(!sessionId){
        sessionId  = createSession(req, res);
    }
    let sessionData = sessions[sessionId] || undefined;
    if (!sessionData){
        sessionId = createSession(req, res);
        sessionData = sessions[sessionId];
    }
    return sessionData;
};

const sessionMiddleware = function(req, res, next){
    const sessionData = getSessionData(req, res); //Optenemos la cookie del usuario
        if(!sessionData || !sessionData.username){
            res.redirect(302, '/login');
            return;
        }
        req.userData = sessionData;
        next();
};

const sessionHijackCheckMiddleware  =function(req, res, next){
    const sessionData = getSessionData(req, res);
    const requestUserAgent = req.get('user-agent');
    const sessionUserAgent = sessionData.userAgent || null;
    if(requestUserAgent != sessionUserAgent){
        const sessionId = getSessionId(req, res);
        delete sessions[sessionId];
        console.log('SESION SECUESTRADA, detectado por User-Agent.');
        createSession(req, res);
    }
    next();
};

app.use(cookieParser());
app.use(express.urlencoded({extended: true}));

app.get('/', (req, res)=>{
    res.send('Hola mundo');
    //res.json({mensajE: 'HOLA MUNDO'});
});

app.post('/login', async (req, res)=>{
    console.log(req.body);
    let {username, password} =req.body;

    //Validando que el usuario y contraseña no esten vacios
    if(username.trim() == "" || password == ""){
        res.send('Datos de acceso incorrecto.');
        return;
    }

    //Convierte el username que tenga mayusculas a minusculas
    username = username.toLowerCase();

    //Buscar un usuario dentro de una lista de usuarios (array) comparando con el username
    const user = users.find(u => u.username == username);

    //Verifica que exista el usuario, si no existe lo saca.
    if(!user){
        res.send('Datos de acceso incorrectos.');
        return;
    }

    //Verifica que las contraseñas que no sean distintas
    if(!await bcrypt.compare(password, user.password)){
        res.send('Datos de acceso incorrectos.')
        return;
    }

    const sessionId = createSession(req, res); //cifrado con el randomByte, base64URL significa que en la red no genere problema por el +/ si no -_
    sessions[sessionId] ['username'] = username;
    res.redirect(302, '/home');
});

app.use('/login', express.static('static/html/login.html'));
app.get('/home', sessionHijackCheckMiddleware, sessionMiddleware, (req, res) => {
    res.send(`Hola ${req.userData.username}`);
});

app.post('/signup', async (req, res) => {
    let {username, password, password2} = req.body;

    if(password != password2){
        res.send('Las contraseñas no coinciden.')
        return;
    }
    if (!isValidPassword(password)) {
        res.send('La contraseña no cumple con caracteristicas de seguridad.')
        return;
    }
    username = username.toLowerCase();
    const user = users.find(u => u.username == username);
    
    if (user) {
        res.send("Nombre de usuario ya esta en uso.");
        return;
    }

    //hasing para la promesa de nivel 12
    let promesa = bcrypt.hash(password, 12);
    //el await esta esperando la promesa
    password = await promesa;

    users.push({ username, password });
    res.redirect('/login');

});

app.use('/signup', express.static('static/html/signup.html'));

//Estamos inicializando un servidor y ponerlo a escuchar peticiones de HTTP
app.listen(port,()=>{
    console.log(`Listening on http://127.0.0.1:${port}`);
});

//12 /02 / 26
//npm init -y
//npm i express
//npm i -D nodemon
//npm run dev