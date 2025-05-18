const Task = require("../models/Task");

const getTasks = async (req, res) => {
  try {
    const { status } = req.query;
    let filter = {};
    if (status) {
      filter.status = status;
    }

    let tasks;

    if (req.user.role === 'admin') {
      tasks = await Task.find(filter).populate(
        "assignedTo",
        "name email profileImageUrl"
      );
    } else {
      tasks = await Task.find({ ...filter, assignedTo: req.user._id }).populate(
        "assignedTo",
        "name email profileImageUrl"
      );
    }

    // Add completed todoChecklist count to each task
    tasks = await Promise.all(
      tasks.map(async (task) => {
        const completedCount = task.todoChecklist.filter(
          (item) => item.completed
        ).length;
        return { ...task._doc, completedTodoCount: completedCount };
      })
    );

    // Status summary counts
    const allTasks = await Task.countDocuments(
      req.user.role === 'admin' ? {} : { assignedTo: req.user._id }
    );

    const pendingTasks = await Task.countDocuments({
      ...filter,
      status: "Pending",
      ...(req.user.role !== "admin" && { assignedTo: req.user._id }),
    });

    const inProgressTasks = await Task.countDocuments({
      ...filter,
      status: "In Progress",
      ...(req.user.role !== "admin" && { assignedTo: req.user._id }),
    });

    const completedTasks = await Task.countDocuments({
      ...filter,
      status: "Completed",
      ...(req.user.role !== "admin" && { assignedTo: req.user._id }),
    });

    res.json({
      tasks,
      statusSummary: {
        all: allTasks,
        pendingTasks,
        inProgressTasks,
        completedTasks,
      },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};


const getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id).populate(
      'assignedTo',
      'name email profileImageUrl'
    );
    if(!task)
      return res.status(404).json({message:"Task not found"})
    res.json(task)
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.messages });
  }
};

const createTask = async (req, res) => {
  try {
    const {title,description, priority,dueDate,assignedTo , attachments,todoChecklist} = req.body;

    if(!Array.isArray(assignedTo)){
        return res.status(400).json({messges:'assignedto must be an array of user IDs'})
    }
    const task = await Task.create({
        title,description, priority,dueDate,assignedTo ,  createdBy:req.user._id , attachments,todoChecklist

    })
    res.status(201).json({msg:"Task create successfully" , task})
  } catch (error) {
    
    res.status(500).json({ message: "Server error", error: error });
  }
};

const updateTask = async (req, res) => {
  try {
    console.log(req.body);
    if (!req.body) {
      return res.status(400).json({ message: "Request body is missing" });
    }

    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    task.title = req.body.title || task.title;
    task.description = req.body.description || task.description;
    task.priority = req.body.priority || task.priority;
    task.dueDate = req.body.dueDate || task.dueDate;
    task.todoChecklist = req.body.todoChecklist || task.todoChecklist;
    task.attachments = req.body.attachments || task.attachments;

    if (req.body.assignedTo) {
      if (!Array.isArray(req.body.assignedTo)) {
        return res.status(400).json({ message: "assignedTo must be an array of user IDs" });
      }
      task.assignedTo = req.body.assignedTo;
    }

    const updatedTask = await task.save();
    res.json({ message: "Task updated successfully", updatedTask });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// const updateTask = async (req, res) => {
//   try {
//     const task = await Task.findById(req.params.id)
//     if(!task)
//       return res.status(404).json({messages:"task not found"})


    
//     task.title = req.body.title || task.title
//     task.description = req.body.description || task.description
//     task.priority = req.body.priority || task.priority
//     task.dueDate = req.body.dueDate || task.dueDate
//     task.todoChecklist = req.body.todoChecklist || task.todoChecklist
//     task.attachments = req.body.attachments || task.attachments

//     if(req.body.assignedTo){
//       if(!Array.isArray(req.body.assignedTo)){
//         return res.status(400).json({message:"assignedTo must be an array of user Id"})
//       }
//       task.assignedTo = req.body.assignedTo;
//     }
//     const updateTask  = await task.save();
//     res.json({messages:"Task updatesd successfully" , updateTask })







//   } catch (error) {
//     console.log(error)
//     res.status(500).json({ message: "Server error", error: error.messages });
//   }
// };

const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if(!task) return res.status(404).json({message:"Task not found"});
    
    await task.deleteOne();
    res.json({message:"Task delete successfully"})
  } catch (error) {
    res.status(500).json({ message: "Server error", error: errro.messages });
  }
};

const updateTaskStatus = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if(!task) return res.status(404).json({message:"Task not found"})
    
      const isAssigned = task.assignedTo.some(
        (userId) => userId.toString() === req.user._id.toString()
      );
    if (!isAssigned && req.user.role !== 'admin') {
  return res.status(403).json({ message: "Not authorized" });
}   
      task.status = req.body.status || task.status;
      
      if(task.status === "Completed"){
        task.todoChecklist.forEach((item) => (item.completed = true))
        task.progress = 100;
      }
      await task.save();
      res.json({message:"Task status update" , task})
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: "Server error", error: error.messages });
  }
};
const updateTaskChecklist = async (req, res) => {
  try {
    const {todoChecklist} = req.body;
    const task = await Task.findById(req.params.id);
    if(!task) return res.status(404).json({messages:"Task not founds"})

    if(!task.assignedTo.includes(req.user.id) && req.user.role !== "admin"){
      return res.status(403).json({message:"Not authorizatied to update checklist"})
    }
    task.todoChecklist  = todoChecklist;
    //auth update progress

    const completedCount = task.todoChecklist.filter(
      (item) => item.completed
    ).length;
    const totalItems = task.todoChecklist.length;
    task.progress = 
      totalItems > 0 ? Math.round((completedCount / totalItems ) * 100) :0;

      // Auto - mark task as complete if all items are check

      if(task.progress === 100){
        task.status = "Completed";
      }else if(task.progress > 0){
        task.status = "In Progress";
      }else{
        task.status = "Pending"
      }  
      await task.save();
      const updatedTask  = await Task.findById(req.params.id).populate(
        "assignedTo",
      )
  } catch (error) {
    res.status(500).json({ message: "Server error", error: errro.messages });
  }
};

const getDashboardData = async (req, res) => {
  try {
  } catch (error) {
    res.status(500).json({ message: "Server error", error: errro.messages });
  }
};

const getUserDashboardData = async (req, res) => {
  try {
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.messages });
  }
};

module.exports = {
  getDashboardData,
  getUserDashboardData,
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  updateTaskStatus,
  updateTaskChecklist,
};



