const { sequelize, Sequelize } = require('../config/db');
const Course = require('./Course');

const Exam = sequelize.define('Exam', {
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
  examDate: {
    type: Sequelize.DATE
  },
  location: {
    type: Sequelize.STRING(100)
  },
  notes: {
    type: Sequelize.TEXT
  }
}, {
  tableName: 'exams_sequelize',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false
});

Course.hasMany(Exam, { foreignKey: 'courseId', onDelete: 'CASCADE' });
Exam.belongsTo(Course, { foreignKey: 'courseId' });

module.exports = Exam;