const cl = console.log;

const spinner = document.getElementById('spinner')
const postForm = document.getElementById('postForm');
const titleControl = document.getElementById('title');
const bodyControl = document.getElementById('body');
const userIdControl = document.getElementById('userId');
const addPostBtn = document.getElementById('addPostBtn');
const updatePostBtn = document.getElementById('updatePostBtn');
const postContainer = document.getElementById('postContainer')

const BASE_URL = 'https://crud-post-90855-default-rtdb.firebaseio.com'
const POSTS_URL = `${BASE_URL}/posts.json`;

function snackBar(msg, icon){
    Swal.fire({
        title : msg,
        icon : icon,
        timer : 3000
        })
    }

let postsArr = []

function createPostCards(arr){
    let result = '';
    for(let i = arr.length-1; i>=0; i--){
        result += `
            <div class="col-md-4 mb-4" id="${arr[i].id}">
                <div class="card h-100">
                    <div class="card-header">
                        <h3>
                            ${arr[i].title}
                        </h3>
                    </div>

                    <div class="card-body">
                        <p class="m-0">
                        ${arr[i].body} ${arr[i].id}
                        </p>
                    </div>

                    <div class="card-footer d-flex justify-content-between">
                        <button
                        onclick="onEdit(this)"
                        class="btn btn-sm btn-outline-primary">Edit</button>
                        <button 
                        onclick="onRemove(this)"
                        class="btn btn-sm btn-outline-danger">Remove</button>
                    </div>
                </div>
            </div>
            
        ` 

    } postContainer.innerHTML = result;
   
}

function fetchPosts (){
    spinner.classList.remove('d-none')
    fetch(POSTS_URL)
        .then(res => {
           return  res.json()
        })
        .then(data => {
        let arr = [];

        for (const key in data) {
            arr.push({
                ...data[key],
                id: key
            });
        }

        createPostCards(arr);
})
        .catch(err =>{
            cl(err)
        })
        .finally(() =>{
            spinner.classList.add('d-none')
        })
    }

fetchPosts()

function onPostSubmit(eve){
    eve.preventDefault()

    let postObj = {
        title : titleControl.value,
        body : bodyControl.value,
        userId : userIdControl.value
    }
    cl(postObj)

    spinner.classList.remove('d-none')
    fetch(POSTS_URL, {
        method : 'POST',
        body : JSON.stringify(postObj),
        headers : {
            "content-type" : "application/json",
            "auth" : "TOKEN from LS"
        }
    })
    .then( res =>{
       return  res.json()
    })
    .then(res => {
        cl(res)
        postForm.reset()
        let col = document.createElement('div')
        col.className = 'col-md-4 mb-4'
        col.id = res.name 
        col.innerHTML = `
           <div class="card h-100">
                    <div class="card-header">
                        <h3>
                            ${postObj.title} 
                        </h3>
                    </div>

                    <div class="card-body">
                        <p class="m-0">
                        ${postObj.body} 
                        </p>
                    </div>

                    <div class="card-footer d-flex justify-content-between">
                        <button
                        onclick="onEdit(this)"
                        class="btn btn-sm btn-outline-primary">Edit</button>
                        <button 
                        onclick="onRemove(this)"
                        class="btn btn-sm btn-outline-danger">Remove</button>
                    </div>
                </div> `
                postContainer.prepend(col)
                snackBar(`The post with id ${res.name} is created successfully !!!`, 'success')
    })
    .catch(err =>{
        cl(err)
    })
    .finally(() =>{
        spinner.classList.add('d-none')
    })
}

function onEdit(ele){
    let EDIT_ID = ele.closest('.col-md-4').id
    localStorage.setItem('EDIT_ID', EDIT_ID)
    cl(EDIT_ID)
    let EDIT_URL = `${BASE_URL}/posts/${EDIT_ID}.json`
    spinner.classList.remove('d-none')
    fetch(EDIT_URL, {
        method : 'GET',
        body : null,
        headers : {
            auth : 'TOKEN from LS'
        }
    })
    .then(res => {
        if(res.ok){ 
            return res.json()}
    })
    .then(data => {
        cl(data)
        titleControl.value = data.title
        bodyControl.value = data.body
        userIdControl.value = data.userId
        addPostBtn.classList.add('d-none')
        updatePostBtn.classList.remove('d-none')
        snackBar(`The post with id${EDIT_ID} is patched successfully !!!`, 'success')
    })
    .catch(err =>{
        snackBar(err)
    })
    .finally(() =>{
        spinner.classList.add('d-none')
    })
}

function onPostUpdate (){
    let UPDATE_ID = localStorage.getItem('EDIT_ID')
    let UPDATED_OBJ = {
        title : titleControl.value,
        body : bodyControl.value,
        userId : userIdControl.value
    }
    let UPDATE_URL = `${BASE_URL}/posts/${UPDATE_ID}.json`

    spinner.classList.remove('d-none')
    fetch(UPDATE_URL, {
        method : 'PATCH',
        body : JSON.stringify(UPDATED_OBJ),
        headers : {
            auth : 'TOKEN from LS'
        }
    })
    .then(res => {
        if(res.ok){
            return res.json()
        }
    })
    .then(data =>{
        cl(data)
        postForm.reset()
        let col = document.getElementById(UPDATE_ID)
         col.querySelector('.card-header h3').innerHTML = UPDATED_OBJ.title
         col.querySelector('.card-body p').innerHTML = UPDATED_OBJ.body
        addPostBtn.classList.remove('d-none')
        updatePostBtn.classList.add('d-none')
        snackBar(`The post with Id ${UPDATE_ID}, is upadated successfully`, 'success')
        
    })
    .catch(err =>{
        cl(err)
    })
    .finally(()=> {
        spinner.classList.add('d-none')
    })
}

function onRemove (ele){

    let REMOVE_ID = ele.closest('.col-md-4').id
    cl(REMOVE_ID)
    Swal.fire({
  title: `Do you want to remove the post with id ${REMOVE_ID}?`,
  showCancelButton: true,
  confirmButtonText: "Remove",
  
}).then((result) => {

  if (result.isConfirmed) {
    let REMOVE_URL = `${BASE_URL}/posts/${REMOVE_ID}.json`

    spinner.classList.remove('d-none')
    fetch(REMOVE_URL,{
        method : 'DELETE',
        body : null,
        headers : {
            auth : 'TOKEN from LS'
        }
    })
    .then(res =>{
        if(res.ok){
            return res.json()
        }
    })
    .then((data  =>{
        cl(data)
        ele.closest('.col-md-4').remove()
        snackBar(`The post with Id ${REMOVE_ID} is removed successfully !!!`, 'success')
    }))
    .catch(err =>{
        cl(err)
    })
    .finally(()=>{
        spinner.classList.add('d-none')
    })
  }
  
});
}
postForm.addEventListener("submit", onPostSubmit)
updatePostBtn.addEventListener("click", onPostUpdate)











