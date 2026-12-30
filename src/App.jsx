import React, { useMemo, useState, useEffect } from "react";
import { supabase } from "./lib/supabaseClient";

// DEMO POSTS
const initialPosts = [
  {
    id: 1,
    name: "Amara Okafor",
    handle: "@amara_o",
    time: "25 minutes ago",
    avatar: "AO",
    color: "peach",
    text: "A little progress every day adds up to big results. What is one thing you are working towards this week?",
    likes: 24,
    comments: 6,
    liked: false,
  },
  {
    id: 2,
    name: "Daniel James",
    handle: "@danielj",
    time: "1 hour ago",
    avatar: "DJ",
    color: "blue",
    text: "Finally finished my first website project. The learning process has been challenging, but showing up consistently really makes a difference.",
    likes: 41,
    comments: 9,
    liked: false,
  },
  {
    id: 3,
    name: "Nneka Eze",
    handle: "@nnekae",
    time: "3 hours ago",
    avatar: "NE",
    color: "green",
    text: "Good people, good ideas and meaningful conversations. That is the kind of community I want to be part of.",
    likes: 18,
    comments: 3,
    liked: false,
  },
];

// PEOPLE
const people = [
  { name: "Amara Okafor", detail: "Product designer", initials: "AO", color: "peach" },
  { name: "Daniel James", detail: "Web developer", initials: "DJ", color: "blue" },
  { name: "Nneka Eze", detail: "Entrepreneur", initials: "NE", color: "green" },
];

// AVATAR COMPONENT
function Avatar({ initials, color = "blue", small = false }) {
  return (
    <div className={`avatar ${color} ${small ? "small" : ""}`}>
      {initials}
    </div>
  );
}
const authInputStyle = {
  width: "100%",
  padding: "13px",
  marginBottom: "15px",
  border: "1px solid #ddd",
  borderRadius: "8px",
  fontSize: "15px",
  boxSizing: "border-box",
};
// MAIN APP

// MAIN APP
function App() {
  const [active, setActive] = useState("Home");
  const [notifications, setNotifications] = useState([]);
const [unreadCount, setUnreadCount] = useState(0);
const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [footballLeagues, setFootballLeagues] = useState([]);
const [footballLoading, setFootballLoading] = useState(false);
const [activeLeague, setActiveLeague] = useState("epl");
  const [currentTime, setCurrentTime] = useState(new Date());
  const [worldNews, setWorldNews] = useState([]);
const [newsLoading, setNewsLoading] = useState(false);
const [readNews, setReadNews] = useState([]);
const [activeNewsCategory, setActiveNewsCategory] = useState("world");
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);
const [posts, setPosts] = useState([]);
const [postsLoading, setPostsLoading] = useState(true);  const [openComments, setOpenComments] = useState({});
const [commentInputs, setCommentInputs] = useState({});
const [replyTo, setReplyTo] = useState({});
const [editingComment, setEditingComment] = useState(null);
const [editCommentText, setEditCommentText] = useState("");
const [activeCommentMenu, setActiveCommentMenu] = useState(null);
const [activePostMenu, setActivePostMenu] = useState(null);
const [commentReactions, setCommentReactions] = useState({});
const [expandedReplies, setExpandedReplies] = useState({});
const [postComments, setPostComments] = useState({});
  const [draft, setDraft] = useState("");
  const [notice, setNotice] = useState("");
  const [following, setFollowing] = useState([]);
  const [message, setMessage] = useState("");

  const [messages, setMessages] = useState([
    { from: "them", text: "Hey! Welcome to ConnectHub." },
    { from: "me", text: "Thanks! Glad to be here." },
  ]);
const [userProfile, setUserProfile] = useState(null);
const [editingProfile, setEditingProfile] = useState(false);
const [profileLoading, setProfileLoading] = useState(false);
const [avatarFile, setAvatarFile] = useState(null);
const [profileMessage, setProfileMessage] = useState("");

const [profileForm, setProfileForm] = useState({
  full_name: "",
  username: "",
  bio: "",
});

  // AUTHENTICATION STATES
const [session, setSession] = useState(null);
const [authMode, setAuthMode] = useState("login");
const [authLoading, setAuthLoading] = useState(false);
const [authError, setAuthError] = useState("");
const [authMessage, setAuthMessage] = useState("");

const [authForm, setAuthForm] = useState({
  fullName: "",
  username: "",
  email: "",
  password: "",
});
useEffect(() => {
  supabase.auth.getSession().then(({ data: { session } }) => {
    setSession(session);
  });

  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((_event, session) => {
    setSession(session);
  });

  return () => subscription.unsubscribe();
}, []);
// LOAD POSTS FROM SUPABASE
useEffect(() => {
  let cancelled = false;

  async function loadPosts() {
    if (!session?.user) {
      setPosts([]);
      setPostsLoading(false);
      return;
    }

    setPostsLoading(true);

    const { data: postsData, error } = await supabase
      .from("posts")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error loading posts:", error.message);
      setPostsLoading(false);
      return;
    }

    const userIds = [
      ...new Set(postsData.map((post) => post.user_id)),
    ];
    const { data: likesData, error: likesError } = await supabase
  .from("likes")
  .select("post_id, user_id");

if (likesError) {
  console.error("Error loading likes:", likesError.message);
}

const savedLikes = likesData || [];
const { data: savedComments, error: commentsError } = await supabase
  .from("comments")
  .select("post_id");

if (commentsError) {
  console.error("Error loading comment counts:", commentsError.message);
}

const allSavedComments = savedComments || [];

    let profilesData = [];

    if (userIds.length > 0) {
      const { data, error: profileError } = await supabase
        .from("profiles")
        .select("id, full_name, username, avatar_url")
        .in("id", userIds);

      if (profileError) {
        console.error("Error loading authors:", profileError.message);
      }

      profilesData = data || [];
    }

    if (cancelled) return;

    const formattedPosts = postsData.map((post) => {
      const profile = profilesData.find(
        (item) => item.id === post.user_id
      );

      const fullName = profile?.full_name || "ConnectHub Member";

      return {
        id: post.id,
        user_id: post.user_id,
        name: fullName,
        handle: "@" + (profile?.username || "user"),
        avatar: fullName
          .split(" ")
          .map((word) => word[0])
          .join("")
          .slice(0, 2)
          .toUpperCase(),
        avatar_url: profile?.avatar_url || null,
        time: new Date(post.created_at).toLocaleString(),
        color: "purple",
        text: post.content,
      likes: savedLikes.filter(
  (like) => like.post_id === post.id
).length,

comments: allSavedComments.filter(
  (comment) => comment.post_id === post.id
).length,

liked: savedLikes.some(
  (like) =>
    like.post_id === post.id &&
    like.user_id === session.user.id
),
      };
    });

    setPosts(formattedPosts);
    setPostsLoading(false);
  }

  loadPosts();

  return () => {
    cancelled = true;
  };
}, [session]);


// LOAD SAVED COMMENTS
useEffect(() => {
  let cancelled = false;

  async function loadComments() {
    if (!session?.user) {
      setPostComments({});
      return;
    }

    const { data: commentsData, error } = await supabase
      .from("comments")
      .select("*")
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Error loading comments:", error.message);
      return;
    }

    const userIds = [
      ...new Set(commentsData.map((comment) => comment.user_id)),
    ];

    let profilesData = [];

    if (userIds.length > 0) {
      const { data, error: profileError } = await supabase
        .from("profiles")
        .select("id, full_name, username, avatar_url")
        .in("id", userIds);

      if (profileError) {
        console.error("Error loading comment authors:", profileError.message);
      }

      profilesData = data || [];
    }

    if (cancelled) return;

    const groupedComments = {};

    commentsData.forEach((comment) => {
      const profile = profilesData.find(
        (item) => item.id === comment.user_id
      );

      if (!groupedComments[comment.post_id]) {
        groupedComments[comment.post_id] = [];
      }

      groupedComments[comment.post_id].push({
        id: comment.id,
        post_id: comment.post_id,
        parent_comment_id: comment.parent_comment_id,
        user_id: comment.user_id,
        name: profile?.full_name || "ConnectHub Member",
        username: profile?.username || "user",
        avatar_url: profile?.avatar_url || null,
        text: comment.content,
        time: new Date(comment.created_at).toLocaleString(),
      });
    });

    setPostComments(groupedComments);
  }

  loadComments();

  return () => {
    cancelled = true;
  };
}, [session]);


// REALTIME UPDATES
useEffect(() => {
  if (!session?.user) return;

  const channel = supabase
    .channel("connecthub-live-updates")
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "posts",
      },
      async (payload) => {
        const newPost = payload.new;

        const { data: profile, error } = await supabase
          .from("profiles")
          .select("full_name, username, avatar_url")
          .eq("id", newPost.user_id)
          .single();

        if (error) {
          console.error("Unable to load post author:", error.message);
        }

        const fullName = profile?.full_name || "ConnectHub Member";

        const postToDisplay = {
          id: newPost.id,
          user_id: newPost.user_id,
          name: fullName,
          handle: "@" + (profile?.username || "user"),
          avatar: fullName
            .split(" ")
            .map((word) => word[0])
            .join("")
            .slice(0, 2)
            .toUpperCase(),
          avatar_url: profile?.avatar_url || null,
          time: "Just now",
          color: "purple",
          text: newPost.content,
          likes: 0,
          comments: 0,
          liked: false,
        };

        setPosts((current) => {
          const alreadyExists = current.some(
            (post) => post.id === newPost.id
          );

          if (alreadyExists) return current;

          return [postToDisplay, ...current];
        });
      }
    )
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "comments",
      },
      (payload) => {
        console.log("New comment received:", payload.new);
      }
    )
    .subscribe((status) => {
      console.log("ConnectHub Realtime:", status);
    });

  return () => {
    supabase.removeChannel(channel);
  };
}, [session]);
useEffect(() => {
  async function loadUserProfile() {
    if (!session?.user) {
      setUserProfile(null);
      return;
    }

    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", session.user.id)
      .single();

    if (error) {
      console.error("Profile loading error:", error.message);
      return;
    }

    setUserProfile(data);

    setProfileForm({
      full_name: data.full_name || "",
      username: data.username || "",
      bio: data.bio || "",
    });
  }

  loadUserProfile();
}, [session]);

  // SUPABASE CONNECTION TEST
  useEffect(() => {
    async function testConnection() {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .limit(1);

      if (error) {
        console.log("Supabase response:", error.message);
      } else {
        console.log("Supabase connected successfully!", data);
      }
    }

    testConnection();
  }, []);

  // PAGE TITLE
  const pageTitle = useMemo(
    () =>
      ({
        Home: "Your feed",
        Explore: "Explore people",
        Messages: "Messages",
        Notifications: "Notifications",
        Profile: "Your profile",
        Settings: "Settings",
      }[active] || active),
    [active]
  );
// HANDLE AUTH FORM CHANGES
function handleAuthChange(event) {
  const { name, value } = event.target;

  setAuthForm((current) => ({
    ...current,
    [name]: value,
  }));
}

// REGISTER USER
async function signUp(event) {
  event.preventDefault();

  setAuthError("");
  setAuthMessage("");

  if (authForm.password.length < 6) {
    setAuthError("Password must be at least 6 characters.");
    return;
  }

  setAuthLoading(true);

  try {
    const { data, error } = await supabase.auth.signUp({
      email: authForm.email,
      password: authForm.password,
      options: {
        data: {
          full_name: authForm.fullName,
          username: authForm.username,
        },
      },
    });

    if (error) throw error;

    if (data.user) {
      setAuthMessage(
        "Registration successful! Please check your email to verify your account."
      );
    }
  } catch (error) {
    setAuthError(error.message);
  } finally {
    setAuthLoading(false);
  }
}

// LOGIN USER
async function signIn(event) {
  event.preventDefault();

  setAuthError("");
  setAuthMessage("");
  setAuthLoading(true);

  try {
    const { data, error } = await supabase.functions.invoke(
      "clever-endpoint",
      {
        body: {
          username: authForm.email.trim(),
          password: authForm.password,
        },
      }
    );

    if (error) {
      let message = "Login failed. Please try again.";

      if (error.context) {
        try {
          const errorData = await error.context.json();

          if (errorData?.error) {
            message = errorData.error;
          }
        } catch {
          message = error.message;
        }
      }

      throw new Error(message);
    }

    if (data?.error) {
      throw new Error(data.error);
    }

    if (!data?.session) {
      throw new Error("Login failed. Please try again.");
    }

    const { error: sessionError } = await supabase.auth.setSession({
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token,
    });

    if (sessionError) throw sessionError;

  } catch (error) {
    setAuthError(error.message || "Unable to log in. Please try again.");
  } finally {
    setAuthLoading(false);
  }
}
async function forgotPassword() {
  setAuthError("");
  setAuthMessage("");

  if (!authForm.email.includes("@")) {
    setAuthError("Please enter your registered email address.");
    return;
  }

  setAuthLoading(true);

  try {
    const { error } = await supabase.auth.resetPasswordForEmail(
      authForm.email,
      {
        redirectTo: window.location.origin,
      }
    );

    if (error) throw error;

    setAuthMessage(
      "Password reset link sent! Please check your email."
    );
  } catch (error) {
    setAuthError(error.message);
  } finally {
    setAuthLoading(false);
  }
}
// LOGOUT USER
async function signOut() {
  const { error } = await supabase.auth.signOut();

  if (error) {
    setAuthError(error.message);
  }
}
// HANDLE PROFILE FORM CHANGES
function handleProfileChange(event) {
  const { name, value } = event.target;

  setProfileForm((current) => ({
    ...current,
    [name]: value,
  }));
}

// SAVE PROFILE CHANGES
async function saveProfile(event) {
  event.preventDefault();

  if (!session?.user) return;

  setProfileLoading(true);
  setProfileMessage("");

  try {
    let avatarUrl = userProfile?.avatar_url || null;

    // UPLOAD PROFILE PICTURE
    if (avatarFile) {
      if (!avatarFile.type.startsWith("image/")) {
        throw new Error("Please select a valid image.");
      }

      if (avatarFile.size > 5 * 1024 * 1024) {
        throw new Error("Image must not exceed 5MB.");
      }

      const fileExtension = avatarFile.name.split(".").pop();

      const filePath = `${session.user.id}/${Date.now()}.${fileExtension}`;

      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(filePath, avatarFile);

      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage
        .from("avatars")
        .getPublicUrl(filePath);

      avatarUrl = publicUrlData.publicUrl;
    }

    // SAVE PROFILE INFORMATION
    const { data, error } = await supabase
      .from("profiles")
      .update({
        full_name: profileForm.full_name,
        username: profileForm.username,
        bio: profileForm.bio,
        avatar_url: avatarUrl,
      })
      .eq("id", session.user.id)
      .select()
      .single();

    if (error) throw error;

    setUserProfile(data);
    setAvatarFile(null);
    setEditingProfile(false);
    setProfileMessage("Profile updated successfully!");

  } catch (error) {
    setProfileMessage(error.message);
  } finally {
    setProfileLoading(false);
  }
}
  // PUBLISH POST
// ADD COMMENT
async function updateComment(postId, commentId) {
  const updatedText = editCommentText.trim();

  if (!updatedText) {
    setNotice("Comment cannot be empty.");
    return;
  }

  const { error } = await supabase
    .from("comments")
    .update({ content: updatedText })
    .eq("id", commentId)
    .eq("user_id", session.user.id);

  if (error) {
    console.error("Comment update error:", error.message);
    setNotice("Unable to update comment. Please try again.");
    return;
  }

  setPostComments((current) => ({
    ...current,
    [postId]: (current[postId] || []).map((comment) =>
      comment.id === commentId
        ? { ...comment, text: updatedText }
        : comment
    ),
  }));

  setEditingComment(null);
  setEditCommentText("");
  setActiveCommentMenu(null);
  setNotice("Comment updated successfully.");
}
async function fetchWorldNews() {
  setNewsLoading(true);

  const { data, error } = await supabase.functions.invoke("world-news");

  if (error) {
    console.error("World news error:", error.message);
    setNewsLoading(false);
    return;
  }

  if (data?.error) {
    console.error("News API error:", data.error);
    setNewsLoading(false);
    return;
  }

  setWorldNews(data?.categories || []);
  setNewsLoading(false);
}
useEffect(() => {
  fetchWorldNews();
}, []);
useEffect(() => {
  fetchFootballTables();
}, []);
useEffect(() => {
  if (session?.user?.id) {
    fetchNotifications();
  } else {
    setNotifications([]);
    setUnreadCount(0);
  }
}, [session?.user?.id]);
useEffect(() => {
  if (!session?.user?.id) return;

  const channel = supabase
    .channel("live-notifications-" + session.user.id)
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "notifications",
        filter: `recipient_id=eq.${session.user.id}`,
      },
      (payload) => {
        const newNotification = payload.new;

        setNotifications((current) => [
          newNotification,
          ...current,
        ]);

        if (!newNotification.is_read) {
          setUnreadCount((current) => current + 1);
        }
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}, [session?.user?.id]);
async function deletePost(postId) {
  const confirmed = window.confirm(
    "Are you sure you want to delete this post?"
  );

  if (!confirmed) return;

  const { error } = await supabase
    .from("posts")
    .delete()
    .eq("id", postId)
    .eq("user_id", session.user.id);

  if (error) {
    console.error("Post deletion error:", error.message);
    setNotice("Unable to delete post. Please try again.");
    return;
  }

  setPosts((current) =>
    current.filter((post) => post.id !== postId)
  );

  setActivePostMenu(null);
  setNotice("Post deleted successfully.");
}
async function deleteComment(postId, commentId) {
  const confirmed = window.confirm(
    "Are you sure you want to delete this comment?"
  );

  if (!confirmed) return;

  const { error } = await supabase
    .from("comments")
    .delete()
    .eq("id", commentId);

 if (error) {
    console.error("Comment deletion error:", error.message);
    setNotice("Unable to delete comment. Please try again.");
    return;
  }

  setPostComments((current) => ({
    ...current,
    [postId]: (current[postId] || []).filter(
      (comment) => comment.id !== commentId
    ),
  }));

  setPosts((current) =>
    current.map((post) =>
      post.id === postId
        ? {
            ...post,
            comments: Math.max(0, (post.comments || 0) - 1),
          }
        : post
    )
  );

  setActiveCommentMenu(null);
  setNotice("Comment deleted successfully.");
}


async function addComment(postId, parentCommentId = null) {
  const text = commentInputs[postId]?.trim();

  if (!text) return;

  if (!session?.user) {
    setNotice("Please log in to comment.");
    return;
  }

  const { data, error } = await supabase
    .from("comments")
    .insert([
      {
        post_id: postId,
        user_id: session.user.id,
        parent_comment_id: parentCommentId,
        content: text,
      },
    ])
    .select()
    .single();

  if (error) {
    console.error("Comment publishing error:", error.message);
    setNotice("Unable to publish comment. Please try again.");
    return;
  } 
    // Notify the owner of the post
  const { data: postOwner } = await supabase
    .from("posts")
    .select("user_id")
    .eq("id", postId)
    .single();

  if (
    postOwner?.user_id &&
    postOwner.user_id !== session.user.id
  ) {
    const { error: notificationError } = await supabase
      .from("notifications")
      .insert({
        recipient_id: postOwner.user_id,
        actor_id: session.user.id,
        type: "comment",
        message: `${userProfile?.full_name || "Someone"} commented on your post.`,
        post_id: postId,
        comment_id: data.id,
      });

    if (notificationError) {
      console.error("Comment notification error:", notificationError.message);
    }
  }

  const newComment = {
    id: data.id,
    post_id: data.post_id,
    parent_comment_id: data.parent_comment_id,
    user_id: data.user_id,
    name: userProfile?.full_name || "ConnectHub Member",
    username: userProfile?.username || "user",
    avatar_url: userProfile?.avatar_url || null,
    text: data.content,
    time: "Just now",
  };

  setPostComments((current) => ({
    ...current,
    [postId]: [...(current[postId] || []), newComment],
  }));

  setPosts((current) =>
    current.map((post) =>
      post.id === postId
        ? { ...post, comments: (post.comments || 0) + 1 }
        : post
    )
  );

  setCommentInputs((current) => ({
    ...current,
    [postId]: "",
  }));
}
async function fetchFootballTables() {
  setFootballLoading(true);
  console.log("Football Hub: loading started");

  try {
    const { data, error } = await supabase.functions.invoke(
      "football-tables"
    );

    if (error) {
      console.error("Football tables error:", error.message);
      return;
    }

    setFootballLeagues(data?.leagues || []);
  } catch (error) {
    console.error("Football tables error:", error);
  } finally {
    setFootballLoading(false);
  }
}
async function fetchNotifications() {
  if (!session?.user?.id) return;

  setNotificationsLoading(true);

  const { data, error } = await supabase
    .from("notifications")
    .select("*")
    .eq("recipient_id", session.user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Notifications error:", error.message);
    setNotificationsLoading(false);
    return;
  }

  setNotifications(data || []);
  setUnreadCount((data || []).filter((item) => !item.is_read).length);

  setNotificationsLoading(false);
}
async function markNotificationAsRead(id) {
  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("id", id)
    .eq("recipient_id", session.user.id);

  if (error) {
    console.error("Mark as read error:", error.message);
    return;
  }

  setNotifications((current) =>
    current.map((item) =>
      item.id === id ? { ...item, is_read: true } : item
    )
  );

  setUnreadCount((current) => Math.max(0, current - 1));
}
// PUBLISH POSTS
async function publishPost(event) {
  event.preventDefault();

  if (!draft.trim()) return;

  if (!session?.user) {
    setNotice("Please log in to publish a post.");
    return;
  }

  const postContent = draft.trim();

  const { data, error } = await supabase
    .from("posts")
    .insert([
      {
        user_id: session.user.id,
        content: postContent,
      },
    ])
    .select()
    .single();

  if (error) {
    console.error("Post publishing error:", error.message);
    setNotice("Unable to publish post. Please try again.");
    return;
  }

  const fullName = userProfile?.full_name || "ConnectHub Member";

  const newPost = {
    id: data.id,
    user_id: data.user_id,
    name: fullName,
    handle: "@" + (userProfile?.username || "user"),
    avatar: fullName
      .split(" ")
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase(),
    avatar_url: userProfile?.avatar_url || null,
    time: "Just now",
    color: "purple",
    text: data.content,
    likes: 0,
    comments: 0,
    liked: false,
  };

  setPosts((current) => {
    const alreadyExists = current.some(
      (post) => post.id === newPost.id
    );

    if (alreadyExists) return current;

    return [newPost, ...current];
  });

  setDraft("");
  setNotice("Your post has been published!");

  window.setTimeout(() => setNotice(""), 3000);

  setActive("Home");
}
  // LIKE POSTS
  async function toggleLike(id) {
  if (!session?.user) {
    setNotice("Please log in to like posts.");
    return;
  }

  try {
    const { data: existingLike, error: checkError } = await supabase
      .from("likes")
      .select("id")
      .eq("post_id", id)
      .eq("user_id", session.user.id)
      .maybeSingle();

    if (checkError) throw checkError;

    if (existingLike) {
      const { error } = await supabase
        .from("likes")
        .delete()
        .eq("id", existingLike.id);

      if (error) throw error;

      setPosts((current) =>
        current.map((post) =>
          post.id === id
            ? {
                ...post,
                liked: false,
                likes: Math.max(0, post.likes - 1),
              }
            : post
        )
      );
    } else {
      const { error } = await supabase
        .from("likes")
        .insert({
          post_id: id,
          user_id: session.user.id,
        });

      if (error) throw error;

      setPosts((current) =>
        current.map((post) =>
          post.id === id
            ? {
                ...post,
                liked: true,
                likes: post.likes + 1,
              }
            : post
        )
      );
    }
  } catch (error) {
    console.error("Like error:", error.message);
    setNotice("Unable to update like. Please try again.");
  }
}

  // FOLLOW PEOPLE
  function toggleFollow(name) {
    setFollowing((current) =>
      current.includes(name)
        ? current.filter((item) => item !== name)
        : [...current, name]
    );
  }

  // SEND MESSAGE
  function sendMessage(event) {
    event.preventDefault();

    if (!message.trim()) return;

    setMessages((current) => [
      ...current,
      { from: "me", text: message.trim() },
    ]);

    setMessage("");
  }

  // NAVIGATION ITEMS
  const navItems = [
    ["Home", "⌂"],
    ["Explore", "⌕"],
    ["Messages", "✉"],
    ["Notifications", "♡"],
    ["Profile", "◉"],
    ["Settings", "⚙"],
  ];
// SHOW LOGIN OR REGISTRATION PAGE IF USER IS NOT LOGGED IN
if (!session) {
  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      background: "#f3f4f6",
      fontFamily: "Arial, sans-serif",
      padding: "20px"
    }}>
      <div style={{
        background: "white",
        padding: "35px",
        borderRadius: "15px",
        width: "100%",
        maxWidth: "400px",
        boxShadow: "0 4px 20px rgba(0,0,0,0.08)"
      }}>
        <h1 style={{ textAlign: "center", color: "#2563eb" }}>
          ConnectHub
        </h1>

        <h2 style={{ textAlign: "center" }}>
          {authMode === "login" ? "Welcome Back!" : "Create Your Account"}
        </h2>

        <p style={{ textAlign: "center", color: "#666" }}>
          {authMode === "login"
            ? "Log in to continue to ConnectHub."
            : "Join our growing community today."}
        </p>

        <form onSubmit={authMode === "login" ? signIn : signUp}>

          {authMode === "register" && (
            <>
              <input
                name="fullName"
                placeholder="Full Name"
                value={authForm.fullName}
                onChange={handleAuthChange}
                required
                style={authInputStyle}
              />

              <input
                name="username"
                placeholder="Username"
                value={authForm.username}
                onChange={handleAuthChange}
                required
                style={authInputStyle}
              />
            </>
          )}
<input
  type="text"
  name="email"
placeholder="Email Address or Username"
  value={authForm.email}
  onChange={handleAuthChange}
  required
  style={authInputStyle}
/>

          <input
            type="password"
            name="password"
            placeholder="Password"
            value={authForm.password}
            onChange={handleAuthChange}
            required
            style={authInputStyle}
          />
          {authMode === "login" && (
  <p style={{ textAlign: "right", marginTop: "-5px" }}>
    <button
      type="button"
      onClick={forgotPassword}
      disabled={authLoading}
      style={{
        border: "none",
        background: "none",
        color: "#2563eb",
        cursor: "pointer",
        fontSize: "14px",
      }}
    >
      Forgot Password?
    </button>
  </p>
)}

          {authError && (
            <p style={{ color: "red" }}>{authError}</p>
          )}

          {authMessage && (
            <p style={{ color: "green" }}>{authMessage}</p>
          )}

          <button
            type="submit"
            disabled={authLoading}
            style={{
              width: "100%",
              padding: "13px",
              background: "#2563eb",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontSize: "16px",
              marginTop: "10px"
            }}
          >
            {authLoading
              ? "Please wait..."
              : authMode === "login"
              ? "Log In"
              : "Create Account"}
          </button>
        </form>

        <p style={{ textAlign: "center", marginTop: "20px" }}>
          {authMode === "login"
            ? "Don't have an account?"
            : "Already have an account?"}

          <button
            onClick={() => {
              setAuthMode(authMode === "login" ? "register" : "login");
              setAuthError("");
              setAuthMessage("");
            }}
            style={{
              border: "none",
              background: "none",
              color: "#2563eb",
              cursor: "pointer",
              fontWeight: "bold"
            }}
          >
            {authMode === "login" ? " Sign Up" : " Log In"}
          </button>
        </p>
      </div>
    </div>
  );
}
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">C</span>
          <span>
            Connect<span className="brand-light">Hub</span>
          </span>
        </div>

        <button
          className="compose-side"
          onClick={() => setActive("Home")}
        >
          ＋ <span>Create a post</span>
        </button>

        <nav className="nav-list mobile-nav" aria-label="Main navigation">
          {navItems.map(([label, icon]) => (
            <button
              key={label}
              className={`nav-item ${active === label ? "active" : ""}`}
              onClick={() => setActive(label)}
            >
              <span className="nav-icon">{icon}</span>
            {label}

{label === "Notifications" && unreadCount > 0 && (
  <span className="notification-badge">
    {unreadCount}
  </span>
)}
              {label === "Messages" && <span className="nav-dot" />}
            </button>
          ))}
        </nav>

       <div className="sidebar-bottom">
  <Avatar
    initials={
      userProfile?.full_name
        ? userProfile.full_name
            .split(" ")
            .map((word) => word[0])
            .join("")
            .slice(0, 2)
            .toUpperCase()
        : "U"
    }
    color="purple"
  />

  <div className="account-details">
    <strong>
      {userProfile?.full_name || "Loading account..."}
    </strong>

    <span>
      @{userProfile?.username || "username"}
    </span>

    <span className="online-status">
      <span className="online-dot"></span>
      Online
    </span>
  </div>
</div>
        <button
  onClick={signOut}
  style={{
    width: "100%",
    padding: "12px",
    marginTop: "20px",
    background: "#fee2e2",
    color: "#dc2626",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "15px",
    fontWeight: "bold",
  }}
>
  Log Out
</button>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div>
            <span className="eyebrow">COMMUNITY</span>
            <h1>{pageTitle}</h1>
          </div>

          <div className="top-actions">
            <button
              className="icon-button"
              aria-label="Search"
              onClick={() => setActive("Explore")}
            >
              ⌕
            </button>
          {userProfile?.avatar_url ? (
  <img
    src={userProfile.avatar_url}
    alt={userProfile.full_name}
    style={{
      width: "36px",
      height: "36px",
      borderRadius: "50%",
      objectFit: "cover",
    }}
  />
) : (
  <Avatar
    initials={
      userProfile?.full_name
        ? userProfile.full_name
            .split(" ")
            .map((word) => word[0])
            .join("")
            .slice(0, 2)
            .toUpperCase()
        : "U"
    }
    color="purple"
    small
  />
)}
          </div>
        </header>

        {/* HOME PAGE */}
        {active === "Home" && (
          <div className="content-grid">
            <section className="feed-column">
              <div className="welcome-card">
                <div>
                  <span className="eyebrow light">
                    YOUR COMMUNITY, YOUR SPACE
                  </span>
                  <h2>
                    Good things happen
                    <br />
                    when we connect.
                  </h2>
                  <p>
                    Share an update, discover new people and join the
                    conversation.
                  </p>
                </div>
                <div className="welcome-art">✳</div>
              </div>

              <form className="composer card" onSubmit={publishPost}>
                <div className="composer-row">
                {userProfile?.avatar_url ? (
  <img
    src={userProfile.avatar_url}
    alt={userProfile.full_name}
    style={{
      width: "42px",
      height: "42px",
      borderRadius: "50%",
      objectFit: "cover",
    }}
  />
) : (
  <Avatar
    initials={
      userProfile?.full_name
        ? userProfile.full_name
            .split(" ")
            .map((word) => word[0])
            .join("")
            .slice(0, 2)
            .toUpperCase()
        : "U"
    }
    color="purple"
  />
)}
                  <textarea
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="What would you like to share?"
                    rows="2"
                  />
                </div>

                <div className="composer-footer">
                  <span className="muted">
                    Be kind. Share something meaningful.
                  </span>
                  <button
                    className="primary-button"
                    type="submit"
                    disabled={!draft.trim()}
                  >
                    Publish post
                  </button>
                </div>
              </form>

              {notice && <div className="notice">{notice}</div>}
<div className="card" style={{
  padding: "20px",
  marginBottom: "20px",
  textAlign: "center"
}}>
  <h2 style={{ margin: "0 0 8px" }}>
    {currentTime.toLocaleTimeString("en-NG", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
      timeZone: "Africa/Lagos"
    })}
  </h2>

  <p style={{ margin: 0, color: "#777" }}>
    {currentTime.toLocaleDateString("en-NG", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Africa/Lagos"
    })}
  </p>
</div>
              <div className="section-heading">
                <h3>Latest posts</h3>
                <button className="text-button">For you⌄</button>
              </div>

            {postsLoading ? (
  <div className="card" style={{ padding: "25px", textAlign: "center" }}>
    Loading posts...
  </div>
) : posts.length === 0 ? (
  <div className="card" style={{ padding: "25px", textAlign: "center" }}>
    <h3>No posts yet</h3>
    <p className="muted">
      Be the first to share something with the ConnectHub community.
    </p>
  </div>
) : (
  posts.map((post) => (
                <article className="post-card card" key={post.id}>
                  <div className="post-head">
{post.avatar_url ? (
  <img
    src={post.avatar_url}
    alt={post.name}
    style={{
      width: "42px",
      height: "42px",
      borderRadius: "50%",
      objectFit: "cover",
    }}
  />
) : (
  <Avatar initials={post.avatar} color={post.color} />
)}

                    <div className="post-author">
                      <strong>{post.name}</strong>
                      <span>
                        {post.handle} · {post.time}
                      </span>
                    </div>

                    <button
  className="more"
  aria-label="More options"
  onClick={() =>
    setActivePostMenu(
      activePostMenu === post.id ? null : post.id
    )
  }
>
  ···
</button>
{activePostMenu === post.id && (
  <div className="post-menu">
    {post.user_id === session?.user?.id && (
      <button
        type="button"
        onClick={() => deletePost(post.id)}
      >
        🗑 Delete Post
      </button>
    )}
  </div>
)}
                  </div>

                  <p className="post-text">{post.text}</p>

                  <div className="post-stats">
                    <span>{post.likes} likes</span>
                    <span>{post.comments} comments</span>
                  </div>

                  <div className="post-actions">
  <button
    className={post.liked ? "liked" : ""}
    onClick={() => toggleLike(post.id)}
  >
    {post.liked ? "♥ Liked" : "♡ Like"}
  </button>

  <button
    onClick={() =>
      setOpenComments((current) => ({
        ...current,
        [post.id]: !current[post.id],
      }))
    }
  >
    ▢ Comment ({post.comments || 0})
  </button>

  <button onClick={() => setNotice("Share feature coming next!")}>
    ↗ Share
  </button>
</div>

{openComments[post.id] && (
<div className="comment-section">

  <div className="comment-list">

    {(postComments[post.id] || [])
      .filter((comment) => !comment.parent_comment_id)
      .map((comment) => (

        <div className="comment-thread" key={comment.id}>

          <div className="comment-item">

            {comment.avatar_url ? (
              <img src={comment.avatar_url} alt={comment.name} />
            ) : (
              <div className="comment-avatar">
                {comment.name?.charAt(0).toUpperCase()}
              </div>
            )}

            <div className="comment-content">

              <div
                className="comment-bubble"
                onClick={() => setActiveCommentMenu(
                  activeCommentMenu === comment.id ? null : comment.id
                )}
              >

                <strong>{comment.name}</strong>

                {editingComment === comment.id ? (
                  <div onClick={(event) => event.stopPropagation()}>

                    <textarea
                      value={editCommentText}
                      onChange={(event) =>
                        setEditCommentText(event.target.value)
                      }
                    />

                    <button
                      type="button"
                      onClick={() => updateComment(post.id, comment.id)}
                    >
                      Save
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setEditingComment(null);
                        setEditCommentText("");
                      }}
                    >
                      Cancel
                    </button>

                  </div>
                ) : (
                  <p>{comment.text}</p>
                )}

              </div>

              <div className="comment-meta">
                <small>{comment.time}</small>
                <button
                  type="button"
                  onClick={() =>
                    setActiveCommentMenu(
                      activeCommentMenu === comment.id ? null : comment.id
                    )
                  }
                >
                  Options
                </button>
              </div>

              {activeCommentMenu === comment.id && (
                <div
                  className="comment-action-menu"
                  onClick={(event) => event.stopPropagation()}
                >

                  <div className="comment-reactions">
                    {["❤️", "😂", "😍", "😮", "😢"].map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => {
                          setCommentReactions((current) => ({
                            ...current,
                            [comment.id]: emoji,
                          }));
                          setActiveCommentMenu(null);
                        }}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setReplyTo((current) => ({
                        ...current,
                        [post.id]: comment.id,
                      }));
                      setActiveCommentMenu(null);
                    }}
                  >
                    ↩ Reply
                  </button>

                  {comment.user_id === session?.user?.id && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingComment(comment.id);
                        setEditCommentText(comment.text);
                        setActiveCommentMenu(null);
                      }}
                    >
                      ✏️ Edit
                    </button>
                  )}

                  {(comment.user_id === session?.user?.id ||
                    post.user_id === session?.user?.id) && (
                    <button
                      type="button"
                      onClick={() => deleteComment(post.id, comment.id)}
                    >
                      🗑 Delete
                    </button>
                  )}

                </div>
              )}

            </div>
          </div>

          <div className="comment-replies">

            {(postComments[post.id] || [])
              .filter((reply) => reply.parent_comment_id === comment.id)
              .map((reply) => (

                <div className="comment-item" key={reply.id}>

                  {reply.avatar_url ? (
                    <img src={reply.avatar_url} alt={reply.name} />
                  ) : (
                    <div className="comment-avatar">
                      {reply.name?.charAt(0).toUpperCase()}
                    </div>
                  )}

                  <div className="comment-content">

                    <div className="comment-bubble">
                      <strong>{reply.name}</strong>
                      <p>{reply.text}</p>
                    </div>

                    <small>{reply.time}</small>

                  </div>

                </div>

              ))}

          </div>

          {replyTo[post.id] === comment.id && (
            <form
              className="comment-form reply-form"
              onSubmit={(event) => {
                event.preventDefault();
                addComment(post.id, comment.id);
                setReplyTo((current) => ({
                  ...current,
                  [post.id]: null,
                }));
              }}
            >

              <input
                type="text"
                placeholder={`Reply to ${comment.name}...`}
                value={commentInputs[post.id] || ""}
                onChange={(event) =>
                  setCommentInputs((current) => ({
                    ...current,
                    [post.id]: event.target.value,
                  }))
                }
              />

              <button type="submit">Reply</button>

            </form>
          )}

        </div>
      ))}

  </div>

  {!replyTo[post.id] && (
    <form
      className="comment-form"
      onSubmit={(event) => {
        event.preventDefault();
        addComment(post.id, null);
      }}
    >

      <input
        type="text"
        placeholder="Add a comment..."
        value={commentInputs[post.id] || ""}
        onChange={(event) =>
          setCommentInputs((current) => ({
            ...current,
            [post.id]: event.target.value,
          }))
        }
      />

      <button type="submit">Post</button>

    </form>
  )}

</div>
)}
                </article>
              ))
)}
            </section>

            <aside className="right-column">
              <div className="card side-card">
                <div className="section-heading">
                  <h3>People to connect</h3>
                  <button
                    className="text-button"
                    onClick={() => setActive("Explore")}
                  >
                    See all
                  </button>
                </div>

                {people.map((person) => (
                  <div className="person-row" key={person.name}>
                    <Avatar
                      initials={person.initials}
                      color={person.color}
                      small
                    />

                    <div className="person-info">
                      <strong>{person.name}</strong>
                      <span>{person.detail}</span>
                    </div>

                    <button
                      className={`follow-button ${
                        following.includes(person.name) ? "following" : ""
                      }`}
                      onClick={() => toggleFollow(person.name)}
                    >
                      {following.includes(person.name)
                        ? "Following"
                        : "Follow"}
                    </button>
                  </div>
                ))}
              </div>
              <div className="card side-card football-card">
  <div className="section-heading">
    <h3>⚽ Football Hub</h3>
    <span>2026/27</span>
  </div>

  <div className="football-tabs">
    {footballLeagues.map((league) => (
      <button
        key={league.id}
        type="button"
        className={activeLeague === league.id ? "active" : ""}
        onClick={() => setActiveLeague(league.id)}
      >
        {league.id === "epl"
          ? "EPL"
          : league.id === "laliga"
          ? "La Liga"
          : "Serie A"}
      </button>
    ))}
  </div>

  {footballLoading ? (
    <p>Loading league tables...</p>
  ) : (
    footballLeagues
      .filter((league) => league.id === activeLeague)
      .map((league) => (
        <div key={league.id} className="football-table">
          <div className="football-table-header">
            <span>#</span>
            <span>Club</span>
            <span>MP</span>
            <span>GD</span>
            <span>Pts</span>
          </div>

          {league.teams.map((team) => (
            <div
              className="football-table-row"
              key={team.team.team_id}
            >
              <span>{team.league_rank}</span>
              <span className="football-club">
                {team.team.name}
              </span>
              <span>{team.games_played}</span>
              <span>{team.goal_difference}</span>
              <strong>{team.points}</strong>
            </div>
          ))}
        </div>
      ))
  )}

  <button
    type="button"
    className="football-refresh"
    onClick={fetchFootballTables}
    disabled={footballLoading}
  >
    ↻ Refresh standings
  </button>
</div>

              <div className="tip-card">
                <span>✦ A COMMUNITY NOTE</span>
                <h3>Make room for good conversations.</h3>
                <p>
                  Respect different views, protect your privacy and help make
                  this a welcoming space.
                </p>
              </div>
            </aside>
          </div>
        )}

        {/* EXPLORE PAGE */}
        {active === "Explore" && (
          <section className="simple-page">
            <div className="card page-card">
              <span className="eyebrow">FIND YOUR PEOPLE</span>
              <h2>Discover people</h2>
              <p className="muted">
                Meet members of the ConnectHub community.
              </p>

              {people.map((person) => (
                <div className="person-row explore-person" key={person.name}>
                  <Avatar
                    initials={person.initials}
                    color={person.color}
                  />

                  <div className="person-info">
                    <strong>{person.name}</strong>
                    <span>{person.detail}</span>
                  </div>

                  <button
                    className={`follow-button ${
                      following.includes(person.name) ? "following" : ""
                    }`}
                    onClick={() => toggleFollow(person.name)}
                  >
                    {following.includes(person.name)
                      ? "Following"
                      : "Follow"}
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* MESSAGES PAGE */}
        {active === "Messages" && (
          <section className="simple-page">
            <div className="card chat-card">
              <div className="chat-heading">
                <Avatar initials="AO" color="peach" />
                <div>
                  <strong>Amara Okafor</strong>
                  <span className="online-label">● Demo conversation</span>
                </div>
              </div>

              <div className="chat-messages">
                {messages.map((item, index) => (
                  <div
                    key={index}
                    className={`bubble ${
                      item.from === "me" ? "mine" : ""
                    }`}
                  >
                    {item.text}
                  </div>
                ))}
              </div>

              <form className="chat-form" onSubmit={sendMessage}>
                <input
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write a message..."
                />

                <button
                  className="primary-button"
                  disabled={!message.trim()}
                >
                  Send
                </button>
              </form>

              <p className="demo-note">
                This is a local demonstration. Messages are not sent to
                another person yet.
              </p>
            </div>
          </section>
        )}
        {active === "Notifications" && (
  <section className="simple-page">
    <div className="card">
      <h2>Notifications</h2>
      <p>Stay updated with what's happening on ConnectHub.</p>

      {notificationsLoading ? (
        <p>Loading notifications...</p>
      ) : notifications.length === 0 ? (
        <p>You have no notifications yet.</p>
      ) : (
        notifications.map((item) => (
          <div
            key={item.id}
            className={`notification-item ${
              item.is_read ? "read" : "unread"
            }`}
          >
            <div>
              <strong>{item.message}</strong>
              <small>
                {new Date(item.created_at).toLocaleString()}
              </small>
              {!item.is_read && (
  <button
    className="mark-read-button"
    onClick={() => markNotificationAsRead(item.id)}
  >
    Mark as read
  </button>
)}
            </div>
          </div>
        ))
      )}
    </div>
  </section>
)}

       {/* NOTIFICATIONS PAGE */}
{active === "Notifications" && (
  <section className="simple-page">
    <div className="card page-card">
     <h2>📰 ConnectHub News</h2>

<div
  style={{
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
    margin: "20px 0",
  }}
>
  {[
    { id: "world", title: "🌍 World" },
    { id: "nigeria", title: "🇳🇬 Nigeria" },
    { id: "football", title: "⚽ Football" },
    { id: "business", title: "💼 Business & Tech" },
  ].map((category) => (
    <button
      key={category.id}
      type="button"
      onClick={() => setActiveNewsCategory(category.id)}
      style={{
        padding: "10px 16px",
        borderRadius: "20px",
        border: "none",
        cursor: "pointer",
        background:
          activeNewsCategory === category.id ? "#1877f2" : "#eee",
        color:
          activeNewsCategory === category.id ? "#fff" : "#333",
        fontWeight: "600",
      }}
    >
      {category.title}
    </button>
  ))}
</div>

      <button
        type="button"
        onClick={fetchWorldNews}
        disabled={newsLoading}
      >
        {newsLoading ? "Loading..." : "Refresh News"}
      </button>

      {newsLoading && worldNews.length === 0 && (
        <p>Loading latest headlines...</p>
      )}

      {!newsLoading && worldNews.length === 0 && (
        <p className="muted">
          No news available right now. Please refresh.
        </p>
      )}

     {worldNews
  .filter((category) => category.id === activeNewsCategory)
  .map((category) => (
  <div key={category.id} style={{ marginTop: "25px" }}>
    <h2>{category.title}</h2>

    {category.articles.length === 0 ? (
      <p className="muted">No articles available right now.</p>
    ) : (
      category.articles.map((article, index) => (
        <div
  key={article.url || index}
  style={{
    padding: "18px",
    marginBottom: "18px",
    background: "#fff",
    border: "1px solid #e5e7eb",
    borderRadius: "14px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
  }}
>
          {article.image && (
            <img
              src={article.image}
              alt={article.title}
              style={{
                width: "100%",
                maxHeight: "200px",
                objectFit: "cover",
                borderRadius: "10px",
              }}
            />
          )}

         <div
  style={{
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: "10px",
  }}
>
  <h3 style={{ margin: "10px 0" }}>{article.title}</h3>

  {!readNews.includes(article.url) && (
    <span
      style={{
        background: "#1877f2",
        color: "#fff",
        padding: "4px 9px",
        borderRadius: "12px",
        fontSize: "11px",
        fontWeight: "bold",
        whiteSpace: "nowrap",
      }}
    >
      NEW
    </span>
  )}
</div>

          <p className="muted">
            {article.source?.name || "News"} ·{" "}
            {article.publishedAt
              ? new Date(article.publishedAt).toLocaleString()
              : ""}
          </p>

          <p>{article.description}</p>

          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              setReadNews((current) =>
                current.includes(article.url)
                  ? current
                  : [...current, article.url]
              )
            }
          >
            Read Full Story →
          </a>
        </div>
      ))
    )}
  </div>
))}
    </div>
  </section>
)}

        {/* PROFILE PAGE */}
    {active === "Profile" && (
  <section className="simple-page">
    <div className="card page-card profile-card">

      {userProfile?.avatar_url ? (
        <img
          src={userProfile.avatar_url}
          alt="Profile"
          className="avatar"
          style={{
            width: "85px",
            height: "85px",
            borderRadius: "50%",
            objectFit: "cover",
          }}
        />
      ) : (
        <Avatar
          initials={
            userProfile?.full_name
              ? userProfile.full_name
                  .split(" ")
                  .map((word) => word[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()
              : "U"
          }
          color="purple"
        />
      )}

      {editingProfile ? (
        <form onSubmit={saveProfile} style={{ width: "100%", marginTop: "20px" }}>
<label>Profile Picture</label>

<input
  type="file"
  accept="image/*"
  onChange={(event) => {
    setAvatarFile(event.target.files[0]);
  }}
  style={{ marginBottom: "15px" }}
/>
          <label>Full Name</label>
          <input
            type="text"
            name="full_name"
            value={profileForm.full_name}
            onChange={handleProfileChange}
            required
            style={authInputStyle}
          />

          <label>Username</label>
          <input
            type="text"
            name="username"
            value={profileForm.username}
            onChange={handleProfileChange}
            required
            style={authInputStyle}
          />

          <label>Bio</label>
          <textarea
            name="bio"
            value={profileForm.bio}
            onChange={handleProfileChange}
            placeholder="Tell people about yourself..."
            rows="4"
            style={authInputStyle}
          />

          <button type="submit" disabled={profileLoading}>
            {profileLoading ? "Saving..." : "Save Changes"}
          </button>

          <button
            type="button"
            onClick={() => setEditingProfile(false)}
          >
            Cancel
          </button>

        </form>
      ) : (
        <>
          <h2>
            {userProfile?.full_name || "Loading profile..."}
          </h2>

          <p className="muted">
            @{userProfile?.username || "username"} · ConnectHub Member
          </p>

          <p>
            {userProfile?.bio ||
              "Welcome to my ConnectHub profile. I'm here to connect and share ideas."}
          </p>

          <button
            onClick={() => setEditingProfile(true)}
            style={{
              padding: "10px 20px",
              background: "#2563eb",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              margin: "15px 0",
            }}
          >
            Edit Profile
          </button>

          <div className="profile-numbers">
            <span>
          <strong>
  {posts.filter((p) => p.name === "You").length}
</strong>
              Posts
            </span>

            <span>
              <strong>{following.length}</strong> Following
            </span>
          </div>
        </>
      )}

      {profileMessage && (
        <p style={{ marginTop: "12px" }}>
          {profileMessage}
        </p>
      )}

    </div>
  </section>
)}

        {/* SETTINGS PAGE */}
        {active === "Settings" && (
          <section className="simple-page">
            <div className="card page-card">
              <h2>Settings</h2>
              <p className="muted">
                Account, privacy and notification settings will be built in
                a later stage.
              </p>

              <div className="setting-row">
                <span>Application</span>
                <strong>ConnectHub demo · v0.1</strong>
              </div>

              <div className="setting-row">
                <span>Account</span>
                <strong>Local preview</strong>
              </div>
            </div>
          </section>
        )}

        <footer className="footer">
          ConnectHub <span>·</span> A new way to connect
        </footer>
      </main>
    </div>
  );
    }
export default App;