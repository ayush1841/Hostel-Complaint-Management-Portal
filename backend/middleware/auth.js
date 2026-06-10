module.exports = (req, res, next) => {
  req.user = {
    id: "student1",
    role: "student",
    name: "Priyanshu"
  };

  next();
};