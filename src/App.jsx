import { useState, useEffect } from "react";
import {
  DragDropContext,
  Droppable,
  Draggable,
} from "@hello-pangea/dnd";
import "./App.css";

const defaultData = {
  todo: [
    {
      id: "1",
      title: "Design UI",
      desc: "Create modern dashboard design",
      priority: "High",
    },
  ],

  progress: [
    {
      id: "2",
      title: "Build API",
      desc: "Develop backend services",
      priority: "Medium",
    },
  ],

  done: [
    {
      id: "3",
      title: "Setup Project",
      desc: "Initialize React project",
      priority: "Low",
    },
  ],
};

function App() {
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem("kanban");
    return saved ? JSON.parse(saved) : defaultData;
  });

  const [text, setText] = useState("");

  useEffect(() => {
    localStorage.setItem("kanban", JSON.stringify(tasks));
  }, [tasks]);

  const onDragEnd = (result) => {
    if (!result.destination) return;

    const sourceCol = result.source.droppableId;
    const destCol = result.destination.droppableId;

    const sourceItems = [...tasks[sourceCol]];
    const destItems = [...tasks[destCol]];

    const [removed] = sourceItems.splice(result.source.index, 1);

    if (sourceCol === destCol) {
      sourceItems.splice(result.destination.index, 0, removed);

      setTasks({
        ...tasks,
        [sourceCol]: sourceItems,
      });
    } else {
      destItems.splice(result.destination.index, 0, removed);

      setTasks({
        ...tasks,
        [sourceCol]: sourceItems,
        [destCol]: destItems,
      });
    }
  };

  const addTask = () => {
    if (!text) return;

    const newTask = {
      id: Date.now().toString(),
      title: text,
      desc: "New Task",
      priority: "Medium",
    };

    setTasks({
      ...tasks,
      todo: [...tasks.todo, newTask],
    });

    setText("");
  };

  const deleteTask = (column, id) => {
    const filtered = tasks[column].filter((item) => item.id !== id);

    setTasks({
      ...tasks,
      [column]: filtered,
    });
  };

  return (
    <div className="app">
      <h1>React Kanban Board</h1>

      <div className="add-task">
        <input
          type="text"
          placeholder="Enter task..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />

        <button onClick={addTask}>Add Task</button>
      </div>

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="board">
          {Object.entries(tasks).map(([columnId, columnItems]) => (
            <Droppable droppableId={columnId} key={columnId}>
              {(provided) => (
                <div
                  className="column"
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                >
                  <h2>{columnId.toUpperCase()}</h2>

                  {columnItems.map((item, index) => (
                    <Draggable
                      draggableId={item.id}
                      index={index}
                      key={item.id}
                    >
                      {(provided) => (
                        <div
                          className="task"
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                        >
                          <div className="top">
                            <h3>{item.title}</h3>

                            <button
                              onClick={() =>
                                deleteTask(columnId, item.id)
                              }
                            >
                              X
                            </button>
                          </div>

                          <p>{item.desc}</p>

                          <span className={item.priority.toLowerCase()}>
                            {item.priority}
                          </span>
                        </div>
                      )}
                    </Draggable>
                  ))}

                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          ))}
        </div>
      </DragDropContext>
    </div>
  );
}

export default App;