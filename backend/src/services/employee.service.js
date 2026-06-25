const hrRepo = require('../repositories/hr.repository');

async function searchEmployees(search) {
  return hrRepo.searchEmployees(search);
}

module.exports = { searchEmployees };
