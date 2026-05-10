const SUPABASE_URL = 'https://jmjvgmlpesetfoydmruo.supabase.co'
const SUPABASE_KEY = 'sb_publishable_FSMWMlIkB6fAi0iy3T4NxA_5BWXrYWM'

const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY)

let loginUser = null

// 지금 로그인 되어있는지 확인
async function checkLogin() {
  const userInfo = document.getElementById('userInfo')

  const { data, error } = await db.auth.getUser()

  if (error) {
    userInfo.textContent = '로그인 상태 확인 실패'
    return
  }

  loginUser = data.user

  if (loginUser) {
    userInfo.textContent = '로그인 상태: ' + loginUser.email
  } else {
    userInfo.textContent = '로그인 상태: 로그아웃'
  }

  showPosts()
}

// 회원가입
async function signup() {
  const email = document.getElementById('signupEmail').value
  const password = document.getElementById('signupPassword').value

  if (!email || !password) {
    alert('이메일이랑 비밀번호를 입력해주세요!')
    return
  }

  const { error } = await db.auth.signUp({
    email: email,
    password: password,
  })

  if (error) {
    alert('회원가입 실패: ' + error.message)
  } else {
    alert('회원가입 완료!')
  }
}

// 로그인
async function login() {
  const email = document.getElementById('loginEmail').value
  const password = document.getElementById('loginPassword').value

  if (!email || !password) {
    alert('이메일이랑 비밀번호를 입력해주세요!')
    return
  }

  const { data, error } = await db.auth.signInWithPassword({
    email: email,
    password: password,
  })

  if (error) {
    alert('로그인 실패: ' + error.message)
  } else {
    loginUser = data.user
    alert('로그인 성공!')
    checkLogin()
  }
}

// 로그아웃
async function logout() {
  await db.auth.signOut()

  loginUser = null
  alert('로그아웃 완료!')
  checkLogin()
}

// 게시글 작성
async function addPost() {
  if (!loginUser) {
    alert('로그인 먼저 해주세요!')
    return
  }

  const title = document.getElementById('title').value
  const content = document.getElementById('content').value

  if (!title || !content) {
    alert('제목이랑 내용을 입력해주세요!')
    return
  }

  // 로그인한 유저 id를 같이 넣어야 나중에 본인 글만 수정/삭제 가능
  const { error } = await db.from('posts').insert([
    {
      title: title,
      content: content,
      user_id: loginUser.id,
    },
  ])

  if (error) {
    alert('게시글 작성 실패: ' + error.message)
  } else {
    alert('게시글 작성 완료!')

    document.getElementById('title').value = ''
    document.getElementById('content').value = ''

    showPosts()
  }
}

// 게시글 목록 보여주기
async function showPosts() {
  const postList = document.getElementById('postList')

  const { data, error } = await db
    .from('posts')
    .select('*')
    .order('id', { ascending: false })

  postList.innerHTML = ''

  if (error) {
    postList.innerHTML = '게시글을 불러오지 못했습니다.'
    return
  }

  if (data.length === 0) {
    postList.innerHTML = '아직 작성된 게시글이 없습니다.'
    return
  }

  data.forEach(function (post) {
    const postBox = document.createElement('div')
    postBox.className = 'post'

    postBox.innerHTML = `
      <h3>${post.title}</h3>
      <p>${post.content}</p>
      <small>작성일: ${new Date(post.created_at).toLocaleString()}</small>
      <br>
      <button onclick="editPost(${post.id})">수정</button>
      <button class="gray-btn" onclick="removePost(${post.id})">삭제</button>
    `

    postList.appendChild(postBox)
  })
}

// 게시글 수정
async function editPost(id) {
  if (!loginUser) {
    alert('로그인 먼저 해주세요!')
    return
  }

  const newTitle = prompt('수정할 제목을 입력해주세요.')
  const newContent = prompt('수정할 내용을 입력해주세요.')

  if (!newTitle || !newContent) {
    alert('수정할 제목이랑 내용을 입력해주세요!')
    return
  }

  const { error } = await db
    .from('posts')
    .update({
      title: newTitle,
      content: newContent,
    })
    .eq('id', id)
    .eq('user_id', loginUser.id)

  if (error) {
    alert('게시글 수정 실패: ' + error.message)
  } else {
    alert('게시글 수정 완료!')
    showPosts()
  }
}

// 게시글 삭제
async function removePost(id) {
  if (!loginUser) {
    alert('로그인 먼저 해주세요!')
    return
  }

  const check = confirm('이 게시글을 삭제할까요?')

  if (!check) {
    return
  }

  const { error } = await db
    .from('posts')
    .delete()
    .eq('id', id)
    .eq('user_id', loginUser.id)

  if (error) {
    alert('게시글 삭제 실패: ' + error.message)
  } else {
    alert('게시글 삭제 완료!')
    showPosts()
  }
}

checkLogin()
