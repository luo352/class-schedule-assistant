const { sequelize, Sequelize } = require('../config/db');
const Course = require('./Course');

const Assignment = sequelize.define('Assignment', {
  id: {
    type: Sequelize.UUID,
    primaryKey: true,
    allowNull: false,
    defaultValue: Sequelize.UUIDV4
  },
  courseId: {
    type: Sequelize.UUID,
    allowNull: false,
    references: {
      model: Course,
      key: 'id'
    }
  },
  title: {
    type: Sequelize.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [1, 100]
    }
  },
  content: {
    type: Sequelize.TEXT
  },
  deadline: {
    type: Sequelize.DATE
  },
  isCompleted: {
    type: Sequelize.BOOLEAN,
    defaultValue: false
  }
}, {
  tableName: 'assignments_sequelize',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false
});

Course.hasMany(Assignment, { foreignKey: 'courseId', onDelete: 'CASCADE' });
Assignment.belongsTo(Course, { foreignKey: 'courseId' });

module.exports = Assignment;