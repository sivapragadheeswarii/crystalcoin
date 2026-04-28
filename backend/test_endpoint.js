const axios = require('axios');

const test = async () => {
    try {
        const res = await axios.get('http://127.0.0.1:5001/api/admin/dashboard-stats');
        console.log('Status:', res.status);
    } catch (err) {
        if (err.response) {
            console.log('Status Error:', err.response.status);
            console.log('Message:', err.response.data);
        } else {
            console.log('Error:', err.message);
        }
    }
};

test();
