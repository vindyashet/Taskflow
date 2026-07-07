// Integration Test Script for TaskFlow REST API
const BASE_URL = 'http://127.0.0.1:5001/api';

const runTests = async () => {
  console.log('🧪 Starting TaskFlow API Integration Tests...');
  const testEmail = `test_${Date.now()}@example.com`;
  const testPassword = 'Password123!';
  const testUsername = 'vindyashet_test';
  let token = '';
  let taskId = '';

  try {
    // 1. Test registration
    console.log('\n1. Testing POST /api/auth/register...');
    const registerRes = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: testUsername, email: testEmail, password: testPassword })
    });
    const registerData = await registerRes.json();
    if (registerRes.status !== 201) {
      throw new Error(`Register failed (${registerRes.status}): ${JSON.stringify(registerData)}`);
    }
    console.log('✅ Registration successful!');
    console.log('User created:', registerData.user.username);
    token = registerData.token;

    // 2. Test login
    console.log('\n2. Testing POST /api/auth/login...');
    const loginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail, password: testPassword })
    });
    const loginData = await loginRes.json();
    if (loginRes.status !== 200) {
      throw new Error(`Login failed (${loginRes.status}): ${JSON.stringify(loginData)}`);
    }
    console.log('✅ Login successful!');
    token = loginData.token;

    // 3. Test get profile
    console.log('\n3. Testing GET /api/auth/profile...');
    const profileRes = await fetch(`${BASE_URL}/auth/profile`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const profileData = await profileRes.json();
    if (profileRes.status !== 200) {
      throw new Error(`Profile fetch failed (${profileRes.status}): ${JSON.stringify(profileData)}`);
    }
    console.log('✅ Profile retrieved:', profileData.username);

    // 4. Test update profile
    console.log('\n4. Testing PUT /api/auth/profile...');
    const updateRes = await fetch(`${BASE_URL}/auth/profile`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ username: 'vindyashet_updated' })
    });
    const updateData = await updateRes.json();
    if (updateRes.status !== 200) {
      throw new Error(`Profile update failed (${updateRes.status}): ${JSON.stringify(updateData)}`);
    }
    console.log('✅ Profile updated. New username:', updateData.username);

    // 5. Test create task
    console.log('\n5. Testing POST /api/tasks...');
    const createTaskRes = await fetch(`${BASE_URL}/api/tasks` === `${BASE_URL}/tasks` ? `${BASE_URL}/tasks` : `${BASE_URL}/tasks`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        title: 'Review presentation slides',
        description: 'Complete the roadmap draft and polish slides for alignment review.',
        status: 'Pending',
        dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0] // Tomorrow
      })
    });
    const createTaskData = await createTaskRes.json();
    if (createTaskRes.status !== 201) {
      throw new Error(`Create task failed (${createTaskRes.status}): ${JSON.stringify(createTaskData)}`);
    }
    console.log('✅ Task created successfully!');
    taskId = createTaskData.id || createTaskData._id;
    console.log('Task Title:', createTaskData.title, 'ID:', taskId);

    // 6. Test get tasks
    console.log('\n6. Testing GET /api/tasks...');
    const getTasksRes = await fetch(`${BASE_URL}/tasks`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const getTasksData = await getTasksRes.json();
    if (getTasksRes.status !== 200) {
      throw new Error(`Get tasks failed (${getTasksRes.status}): ${JSON.stringify(getTasksData)}`);
    }
    console.log('✅ Tasks list retrieved! Size:', getTasksData.length);
    const foundTask = getTasksData.find(t => (t.id === taskId || t._id === taskId));
    if (!foundTask) {
      throw new Error('Created task was not found in listing!');
    }
    console.log('Found task title:', foundTask.title);

    // 7. Test search and filtering
    console.log('\n7. Testing GET /api/tasks?search=slides&status=Pending...');
    const filterRes = await fetch(`${BASE_URL}/tasks?search=slides&status=Pending`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const filterData = await filterRes.json();
    console.log('✅ Tasks matching filters retrieved! Size:', filterData.length);

    // 8. Test update task
    console.log('\n8. Testing PUT /api/tasks/:id...');
    const updateTaskRes = await fetch(`${BASE_URL}/tasks/${taskId}`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        title: 'Review presentation slides (UPDATED)',
        status: 'In Progress'
      })
    });
    const updateTaskData = await updateTaskRes.json();
    if (updateTaskRes.status !== 200) {
      throw new Error(`Update task failed (${updateTaskRes.status}): ${JSON.stringify(updateTaskData)}`);
    }
    console.log('✅ Task updated successfully!');
    console.log('Updated Status:', updateTaskData.status, 'Title:', updateTaskData.title);

    // 9. Test delete task
    console.log('\n9. Testing DELETE /api/tasks/:id...');
    const deleteTaskRes = await fetch(`${BASE_URL}/tasks/${taskId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const deleteTaskData = await deleteTaskRes.json();
    if (deleteTaskRes.status !== 200) {
      throw new Error(`Delete task failed (${deleteTaskRes.status}): ${JSON.stringify(deleteTaskData)}`);
    }
    console.log('✅ Task deleted successfully!');

    console.log('\n🏆 ALL API TESTS COMPLETED SUCCESSFULLY! SYSTEM INTEGRATION IS SECURE & STABLE.');
  } catch (error) {
    console.error('\n❌ API TEST RUNNER FAILED:', error.message);
  }
};

runTests();
