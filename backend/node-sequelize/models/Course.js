const { sequelize, Sequelize } = require('../config/db');

const Course = sequelize.define('Course', {
  id: {
    type: Sequelize.UUID,
    primaryKey: true,
    allowNull: false,
    defaultValue: Sequelize.UUIDV4
  },
  name: {
    type: Sequelize.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [1, 100]
    }
  },
  teacher: {
    type: Sequelize.STRING(50)
  },
  classroom: {
    type: Sequelize.STRING(50)
  },
  timeSlots: {
    type: Sequelize.TEXT,
    get() {
      const value = this.getDataValue('timeSlots');
      return value ? JSON.parse(value) : [];
    },
    set(value) {
      this.setDataValue('timeSlots', JSON.stringify(value));
    }
  },
  weeks: {
    type: Sequelize.TEXT,
    get() {
      const value = this.getDataValue('weeks');
      return value ? JSON.parse(value) : [];
    },
    set(value) {
      this.setDataValue('weeks', JSON.stringify(value));
    }
  },
  color: {
    type: Sequelize.STRING(20)
  },
  notes: {
    type: Sequelize.TEXT
  }
}, {
  tableName: 'courses_sequelize',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = Course;