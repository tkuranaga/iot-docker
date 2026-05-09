const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mqtt = require('mqtt');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// MQTT接続（Docker内のサービス名）
const client = mqtt.connect('mqtt://mosquitto:1883');

client.on('connect', () => {
    console.log('MQTT connected');
    client.subscribe('iot/test');
});

client.on('message', (topic, message) => {
    const msg = message.toString();
    console.log(msg);
    io.emit('data', msg);
});

app.use(express.static('public'));

server.listen(3000, () => {
    console.log('http://localhost:3000');
});

app.get('/send/:msg', (req, res) => {
    const msg = req.params.msg;
    client.publish('iot/test', msg);
    res.send('OK');
});

