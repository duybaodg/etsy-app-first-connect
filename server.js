require('dotenv').config();
const apiKey = process.env.KEY_STRING;
const express = require('express');
const fetch = require('node-fetch');
const hbs = require('hbs');

const app = express();
app.set('view engine', 'hbs');
app.set('views', `${process.cwd()}/views`);

app.get('/ping', async (req, res) => {
  const requestOptions = {
    method: 'GET',
    headers: {
      'x-api-key': apiKey,
    },
  };
  const response = await fetch('https://api.etsy.com/v3/application/openapi-ping', requestOptions);
  console.log(response);
  if (response.ok) {
    const data = await response.json();
    res.send(data);
  } else {
    res.send('error');
  }
});
app.get('/', (req, res) => {
  res.render('index', { apiKey });
});

const clientID = apiKey;
const clientVerifier = 'zFfc_5Fg3fHI6hf898KML2k86kV35P3F0YQWjz7E35A';
const redirectUri = 'http://localhost:3000/oauth/redirect';
app.get('/oauth/redirect', async (req, res) => {
  const authCode = req.query.code;
  const tokenUrl = 'https://api.etsy.com/v3/public/oauth/token';
  const requestOptions = {
    method: 'POST',
    body: JSON.stringify({
      grant_type: 'authorization_code',
      client_id: clientID,
      redirect_uri: redirectUri,
      code: authCode,
      code_verifier: clientVerifier,
    }),
    headers: { 'Content-Type': 'application/json' },
  };
  console.log('requestOptions', requestOptions);
  const response = await fetch(tokenUrl, requestOptions);
  //console.log('response', response);
  if (response.ok) {
    const tokenData = await response.json();
    // Redirect to /welcome with access_token in query string
    res.redirect(`/welcome?access_token=${tokenData.access_token}`);
  } else {
    const errorText = await response.text();
    res.send(errorText);
  }
});
app.get('/welcome', async (req, res) => {
  const { access_token } = req.query;
  //console.log('=>>>>>>>>> ', access_token);
  const user_id = access_token.split('.')[0];
  const requestOptions = {
    headers: {
      'x-api-key': clientID,
      Authorization: `Bearer ${access_token}`,
    },
  };
  const response = await fetch(
    `https://api.etsy.com/v3/application/users/${user_id}`,
    requestOptions
  );
  if (response.ok) {
    const userData = await response.json();
    res.render('welcome', {
      first_name: userData.first_name,
    });
  } else {
    console.log(response.status, response.statusText);
    const errorData = await response.json();
    console.log(errorData);
    res.send('error');
  }
});
const port = 3000;
app.listen(port, () => {
  console.log(`App listening at http://localhost:${port}`);
});
