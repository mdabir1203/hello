const taskTableBody = document.getElementById("task-table-body");
const selectAllBtn = document.getElementById("select-all");
const clearSelectionBtn = document.getElementById("clear-selection");
const deployBtn = document.getElementById("deploy");
const statusEl = document.getElementById("status");

let tasks = [];
let proxies = [];

const ApiClient = (() => {
  let instance;

  function create() {
    const baseHeaders = { "Content-Type": "application/json" };

    return {
      async fetchTasks() {
        const response = await fetch("/api/tasks");
        if (!response.ok) {
          throw new Error(`Failed to fetch tasks (status ${response.status})`);
        }
        return response.json();
      },
      async fetchProxies() {
        const response = await fetch("/api/proxies");
        if (!response.ok) {
          throw new Error(`Failed to fetch proxies (status ${response.status})`);
        }
        return response.json();
      },
      async deploy(assignments) {
        const response = await fetch("/api/deploy", {
          method: "POST",
          headers: baseHeaders,
          body: JSON.stringify({ assignments }),
        });
        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || "Unknown deployment error");
        }
        return response.json();
      },
    };
  }

  return {
    getInstance() {
      if (!instance) {
        instance = create();
      }
      return instance;
    },
  };
})();

function renderTasks() {
  taskTableBody.innerHTML = "";
  tasks.forEach((task) => {
    const row = document.createElement("tr");
    const checkboxCell = document.createElement("td");
    const taskCell = document.createElement("td");
    const descriptionCell = document.createElement("td");
    const proxyCell = document.createElement("td");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.classList.add("task-checkbox");
    checkbox.dataset.taskId = task.id;

    const select = document.createElement("select");
    select.classList.add("proxy-select");
    select.dataset.taskId = task.id;
    const placeholderOption = document.createElement("option");
    placeholderOption.value = "";
    placeholderOption.textContent = "Select proxy";
    select.appendChild(placeholderOption);

    proxies.forEach((proxy, index) => {
      const option = document.createElement("option");
      option.value = index;
      option.textContent = `${proxy.ipAddress}:${proxy.port} (${proxy.provider})`;
      select.appendChild(option);
    });

    checkboxCell.appendChild(checkbox);
    taskCell.textContent = task.name;
    descriptionCell.textContent = task.description;
    proxyCell.appendChild(select);

    row.appendChild(checkboxCell);
    row.appendChild(taskCell);
    row.appendChild(descriptionCell);
    row.appendChild(proxyCell);

    taskTableBody.appendChild(row);
  });
}

async function fetchData() {
  const api = ApiClient.getInstance();

  try {
    const [loadedTasks, loadedProxies] = await Promise.all([
      api.fetchTasks(),
      api.fetchProxies(),
    ]);
    tasks = loadedTasks;
    proxies = loadedProxies;
    renderTasks();
  } catch (error) {
    statusEl.textContent = `Failed to load data: ${error}`;
  }
}

function handleSelectAll() {
  const checkboxes = document.querySelectorAll(".task-checkbox");
  checkboxes.forEach((checkbox, index) => {
    checkbox.checked = index < 100;
  });
}

function handleClearSelection() {
  document.querySelectorAll(".task-checkbox").forEach((checkbox) => {
    checkbox.checked = false;
  });
  document.querySelectorAll(".proxy-select").forEach((select) => {
    select.value = "";
  });
}

async function handleDeploy() {
  const api = ApiClient.getInstance();
  const selectedAssignments = [];
  const selectedTasks = Array.from(
    document.querySelectorAll(".task-checkbox:checked")
  );

  if (selectedTasks.length === 0) {
    statusEl.textContent = "Select at least one task before deploying.";
    return;
  }

  for (const checkbox of selectedTasks) {
    const taskId = Number(checkbox.dataset.taskId);
    const select = document.querySelector(
      `.proxy-select[data-task-id="${taskId}"]`
    );
    if (!select || select.value === "") {
      statusEl.textContent = `Assign a proxy for Task ${taskId} before deploying.`;
      return;
    }
    selectedAssignments.push({
      taskId,
      proxyId: Number(select.value),
    });
  }

  try {
    const result = await api.deploy(selectedAssignments);
    statusEl.textContent = `Deployment scheduled for ${result.count} tasks.`;
  } catch (error) {
    statusEl.textContent = `Deploy failed: ${error}`;
  }
}

selectAllBtn.addEventListener("click", handleSelectAll);
clearSelectionBtn.addEventListener("click", handleClearSelection);
deployBtn.addEventListener("click", handleDeploy);

fetchData();


