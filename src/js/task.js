
(function(){
    
    // get tasks
    getTasks();
    
    let tasks = [];

    // show modal 'add task' button
    const newTaskBtn = document.querySelector('#add-task');
    newTaskBtn.addEventListener('click', showForm);


    async function getTasks(){

        try {
        const id = getProject();
        const url = `/api/tasks?url=${id}`
        const response = await fetch(url);

        const result = await response.json();

        tasks = result.tasks 

        showTasks();
            
        } catch (error) {
            console.log(error);
        }
    }

    function showTasks(){

        cleanTasks();

        console.log(tasks);

        if(tasks.length === 0){
            const container = document.querySelector('#listed-task');
            const noTasks = document.createElement('LI');

            noTasks.textContent = 'No existen tareas aun';
            noTasks.classList.add('no-tasks');


            container.appendChild(noTasks);
            return;
        }


        const status = { 
            0: 'Pending',
            1: 'Complete'
        }

        tasks.forEach(task => {

            // create the container
            const taskContainer = document.createElement('li');
            taskContainer.dataset.taskId = task.id;
            taskContainer.classList.add('task');

            // get the names
            const taskName = document.createElement('P');
            taskName.textContent = task.name;

            // create div with options
            const divOptions = document.createElement('div');
            divOptions.classList.add('options');

            // buttons <COMPLETE> <PENDING>
            const btnStatusTask = document.createElement('button');
            btnStatusTask.classList.add('task-status');
            btnStatusTask.classList.add(`${status[task.status].toLowerCase()}`);
            btnStatusTask.dataset.taskStatus = task.status;
            btnStatusTask.textContent = status[task.status];

            // to delete tasks
            const btnDeleteTasks = document.createElement('button');
            btnDeleteTasks.classList.add('delete-task');
            btnDeleteTasks.dataset.taskId = task.id;
            btnDeleteTasks.textContent = 'Delete'

            // Show in screen <ITEMS>
            divOptions.appendChild(btnStatusTask);
            divOptions.appendChild(btnDeleteTasks);

            taskContainer.appendChild(taskName)
            taskContainer.appendChild(divOptions)

            // put in the HTML
            const taskListed = document.querySelector('#listed-task');
            taskListed.appendChild(taskContainer);


            // console.log(taskContainer);
        })
    }

    // Creating modal form
    function showForm(){
        const modal = document.createElement('DIV');
        modal.classList.add('modal');
        modal.innerHTML =`
        <form class="formulario new-task">
            <legend>Agrega una nueva tarea</legend>
            <div class="campo">
            <label>Tarea</label>
            <input
                type="text"
                name="task"
                id="task"
                placeholder="Agrega una tarea al proyecto actual"
                />
            </div>

            <div class="opciones">
                <input type="submit" value="Agregar" class="submit-new-task"/>
                <button type="button" class="close-modal">Cancelar</button>
            </div>
        </form>
        `;

        setTimeout(() => {
            const formulario = document.querySelector('.formulario');
            formulario.classList.add('animate');
        }, 0);

        modal.addEventListener('click', function(e){
            e.preventDefault();

            // Using delegation

            if(e.target.classList.contains('close-modal')){

                const form = document.querySelector('.formulario');
                form.classList.add('close')
                setTimeout(() => {
                    // cancel modal
                    modal.remove();
                },500);

            }
            if(e.target.classList.contains('submit-new-task')){
                submitFormNewTask();
            }


            // console.log(e.target);
        })

        document.querySelector('.dashboard').appendChild(modal);
    }

    function submitFormNewTask(){
        const task = document.querySelector('#task').value.trim();

        // if task is empty
        if(task === ''){
            // show error alert
            showAlert('El nombre de la tarea es obligatorio','error', document.querySelector('.formulario legend'));
            return;
        } 

        addTask(task);
    }

    // show alert
    function showAlert(message, type, ref){
        // prevent multiple alerts creations
        const prevAlert = document.querySelector('.alert')
        if(prevAlert){
            prevAlert.remove();
        }


        const alert = document.createElement('DIV');

        alert.classList.add('alert',type);
        alert.textContent = message;

        // insert the alert after of <legend>
        // the ref is 'formulario legend'
        ref.parentElement.insertBefore(alert, ref.nextElementSibling);

        // delete alert after 5 secs 
        setTimeout(() => {
            alert.remove();
        }, 3000);
    }

    // consult server to add a new task to the current project
    // Here is the comunication with the server to create tasks
    async function addTask(task){
        // build request
        const data = new FormData();
        data.append('name', task);
        data.append('projectId', getProject());

        // use async-await

        try {
            // url to send request
          const url = 'http://localhost:3000/api/task'  

            // to connect to the API
          const response = await fetch(url,{
            method: 'POST',
            body: data
          });

          const result = await response.json();
          console.log(result);

          showAlert(result.message,result.type, document.querySelector('.formulario legend'));

          if(result.type === 'succes'){
            setTimeout(() => {
                const modal = document.querySelector('.modal');
                modal.remove();
            }, 3000);

            // add task object to the tasks global object
            const taskObj = {
                id: String(result.id),
                projectId: result.projectId,
                name: task,
                status: "0"
            }

            tasks = [...tasks, taskObj];
            showTasks();
          }

        } catch (error) {
            console.log(error);
        }
    }


    function getProject(){
        // take the url
        const projectParams = new URLSearchParams(window.location.search);

        // to read the objects in the url
        const project = Object.fromEntries(projectParams.entries());

        return project.url;
    }


    function cleanTasks(){
        const tasksList = document.querySelector('#listed-task')

        while(tasksList.firstChild){
            tasksList.removeChild(tasksList.firstChild);
        }
    }
})();