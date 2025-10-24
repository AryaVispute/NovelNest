/* Supabase Configuration */
import { createClient } from 'https://cdn.skypack.dev/@supabase/supabase-js@2.39.0';

// Supabase configuration
const supabaseUrl = 'https://zwjrlhqiccpaxsqmzgid.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp3anJsaHFpY2NwYXhzcW16Z2lkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjEyMzY4NjIsImV4cCI6MjA3NjgxMjg2Mn0.pV71OiIvmV-14LwUsW95LdsLeGjuHnExYJI9OZyXz-8';

// Create Supabase client
export const supabase = createClient(supabaseUrl, supabaseKey);

// Authentication service
export class AuthService {
  constructor() {
    this.supabase = supabase;
  }

  // Student authentication
  async studentSignUp(email, password, userData) {
    console.log('🎓 Starting student signup process...');
    console.log('📧 Email:', email);
    console.log('👤 User data:', userData);
    
    try {
      console.log('🔐 Creating auth user...');
      const { data, error } = await this.supabase.auth.signUp({
        email: email,
        password: password,
        options: {
          data: {
            full_name: userData.name,
            student_id: userData.studentId,
            user_type: 'student'
          }
        }
      });

      console.log('🔐 Auth signup result:', { data, error });
      if (error) throw error;

      // If signup successful, insert into students table
      if (data.user) {
        console.log('✅ Auth user created, inserting into students table...');
        console.log('👤 User ID:', data.user.id);
        
        const studentRecord = {
          user_id: data.user.id,
          full_name: userData.name,
          student_id: userData.studentId,
          email: email
        };
        
        console.log('📝 Student record to insert:', studentRecord);
        
        const { error: insertError } = await this.supabase
          .from('students')
          .insert([studentRecord]);

        if (insertError) {
          console.error('❌ Error inserting student data:', insertError);
          throw insertError;
        } else {
          console.log('✅ Student data inserted successfully!');
        }
      }

      return { data, error: null };
    } catch (error) {
      console.error('❌ Student signup error:', error);
      return { data: null, error };
    }
  }

  async studentSignIn(email, password) {
    console.log('🔑 Starting student signin process...');
    console.log('📧 Email:', email);
    
    try {
      console.log('🔐 Attempting auth signin...');
      const { data, error } = await this.supabase.auth.signInWithPassword({
        email: email,
        password: password
      });

      console.log('🔐 Auth signin result:', { data, error });
      if (error) throw error;

      // Get student data
      if (data.user) {
        console.log('✅ Auth successful, fetching student data...');
        console.log('👤 User ID:', data.user.id);
        
        const { data: studentData, error: studentError } = await this.supabase
          .from('students')
          .select('*')
          .eq('user_id', data.user.id)
          .single();

        console.log('👤 Student data fetch result:', { studentData, studentError });
        
        if (studentError) {
          console.error('❌ Error fetching student data:', studentError);
        }

        return { 
          data: { 
            user: data.user, 
            student: studentData 
          }, 
          error: null 
        };
      }

      return { data, error: null };
    } catch (error) {
      console.error('❌ Student signin error:', error);
      return { data: null, error };
    }
  }

  // Admin authentication
  async adminSignUp(email, password, userData) {
    console.log('👨‍💼 Starting admin signup process...');
    console.log('📧 Email:', email);
    console.log('👤 User data:', userData);
    
    try {
      console.log('🔐 Creating auth user...');
      const { data, error } = await this.supabase.auth.signUp({
        email: email,
        password: password,
        options: {
          data: {
            full_name: userData.username,
            user_type: 'admin'
          }
        }
      });

      console.log('🔐 Auth signup result:', { data, error });
      if (error) throw error;

      // If signup successful, insert into admins table
      if (data.user) {
        console.log('✅ Auth user created, inserting into admins table...');
        console.log('👤 User ID:', data.user.id);
        
        const adminRecord = {
          user_id: data.user.id,
          username: userData.username,
          email: email
        };
        
        console.log('📝 Admin record to insert:', adminRecord);
        
        const { error: insertError } = await this.supabase
          .from('admins')
          .insert([adminRecord]);

        if (insertError) {
          console.error('❌ Error inserting admin data:', insertError);
          throw insertError;
        } else {
          console.log('✅ Admin data inserted successfully!');
        }
      }

      return { data, error: null };
    } catch (error) {
      console.error('❌ Admin signup error:', error);
      return { data: null, error };
    }
  }

  async adminSignIn(email, password) {
    console.log('🔑 Starting admin signin process...');
    console.log('📧 Email:', email);
    
    try {
      console.log('🔐 Attempting auth signin...');
      const { data, error } = await this.supabase.auth.signInWithPassword({
        email: email,
        password: password
      });

      console.log('🔐 Auth signin result:', { data, error });
      if (error) throw error;

      // Get admin data
      if (data.user) {
        console.log('✅ Auth successful, fetching admin data...');
        console.log('👤 User ID:', data.user.id);
        
        const { data: adminData, error: adminError } = await this.supabase
          .from('admins')
          .select('*')
          .eq('user_id', data.user.id)
          .single();

        console.log('👨‍💼 Admin data fetch result:', { adminData, adminError });
        
        if (adminError) {
          console.error('❌ Error fetching admin data:', adminError);
        }

        return { 
          data: { 
            user: data.user, 
            admin: adminData 
          }, 
          error: null 
        };
      }

      return { data, error: null };
    } catch (error) {
      console.error('❌ Admin signin error:', error);
      return { data: null, error };
    }
  }

  // Get current user session
  async getCurrentUser() {
    console.log('🔍 Getting current user...');
    try {
      const { data: { user }, error } = await this.supabase.auth.getUser();
      console.log('👤 Current user:', user);
      console.log('❌ Current user error:', error);
      return { user, error };
    } catch (error) {
      console.error('❌ Error getting current user:', error);
      return { user: null, error };
    }
  }

  // Sign out
  async signOut() {
    console.log('🚪 Signing out...');
    try {
      const { error } = await this.supabase.auth.signOut();
      console.log('🚪 Signout result:', { error });
      return { error };
    } catch (error) {
      console.error('❌ Signout error:', error);
      return { error };
    }
  }

  // Listen to auth changes
  onAuthStateChange(callback) {
    return this.supabase.auth.onAuthStateChange(callback);
  }
}

// Create global auth service instance
export const authService = new AuthService();
