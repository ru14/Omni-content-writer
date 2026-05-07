const fs = require('fs');
const path = require('path');

const loadSkills = (skillsDir) => {
  const absolute = path.resolve(skillsDir);
  return fs.readdirSync(absolute)
    .filter((name) => name.endsWith('.js'))
    .reduce((acc, name) => {
      const modulePath = path.join(absolute, name);
      const skill = require(modulePath);
      if (typeof skill !== 'function') {
        return acc;
      }
      acc[path.basename(name, '.js')] = skill;
      return acc;
    }, {});
};

module.exports = { loadSkills };
