const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const DashboardData = sequelize.define(
    'DashboardData',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      value: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
    },
    {
      tableName: 'dashboard_data',
      timestamps: false,
    }
  );

  return DashboardData;
};
