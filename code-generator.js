require('dotenv').config();
const apiKey = process.env.KEY_STRING;
//console.log('api key ====>>>', apiKey);
const crypto = require('crypto');

const base64URLEncode = (str) =>
  str.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
const sha256 = (buffer) => crypto.createHash('sha256').update(buffer).digest();

const codeVerifier = base64URLEncode(crypto.randomBytes(32));

const codeChallenge = base64URLEncode(sha256(codeVerifier));
const state = Math.random().toString(36).substring(7);
console.log(state);
console.log(`code Challenge: ${codeChallenge}`);
console.log(`Code verifier: ${codeVerifier}`);
console.log(
  `Full URL: https://www.etsy.com/oauth/connect?response_type=code&redirect_uri=http://localhost:3000/oauth/redirect&scope=email_r&client_id=${apiKey}&state=${state}&code_challenge=${codeChallenge}&code_challenge_method=S256`
);
