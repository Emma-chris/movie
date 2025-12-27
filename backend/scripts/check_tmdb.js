require('dotenv').config();
const axios = require('axios');

const KEY = process.env.TMDB_API_KEY;
if(!KEY){
  console.error('NO KEY');
  process.exit(1);
}

axios.get('https://api.themoviedb.org/3/search/movie', { params: { api_key: KEY, query: 'matrix', page: 1 } })
  .then(res => {
    console.log('status', res.status);
    console.log('total_results', res.data.total_results);
    console.log('first_title', res.data.results[0] && res.data.results[0].title);
  }).catch(err => {
    if (err.response) {
      console.error('status', err.response.status, 'data', err.response.data);
    } else {
      console.error('err', err.message);
    }
  });