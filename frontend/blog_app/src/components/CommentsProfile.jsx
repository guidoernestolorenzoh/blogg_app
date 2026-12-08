import { Accordion } from "@heroui/react";
import { ChevronDown } from "@gravity-ui/icons";
import { useCommentStore } from "../store/useCommentStore";
import { useAuthStore } from "../store/useAuthStore";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import CommentItem from "./CommentItem";

const CommentsProfile = ({comments = []}) => {
  const { likeComment } = useCommentStore();
  const { user, token } = useAuthStore();
  const [liking, setLiking] = useState(false);
  const [replyingTo, setReplyingTo] = useState(null);
  const navigate = useNavigate();
  const receivedComments = comments;

  const handleLike = async (commentId) => {
    if (!token) return navigate("/login");
    if (liking) return;
    setLiking(true);
    try {
      await likeComment(commentId);
    } catch (error) {
      console.error(error);
    } finally {
      setLiking(false);
    }
  };

  // Agrupar por post
  const groups = {};
  receivedComments.forEach((c) => {
    const postId = c.post?._id || "sin-post";
    if (!groups[postId]) {
      groups[postId] = { post: c.post, all: [] };
    }
    groups[postId].all.push(c);
  });

  // Armar el árbol de replies dentro de cada grupo
  const groupsWithTree = Object.values(groups).map((g) => {
    const byId = {};
    g.all.forEach((c) => {
      byId[c._id] = { ...c, replies: [] };
    });

    const roots = [];
    g.all.forEach((c) => {
      if (!c.parent) {
        roots.push(byId[c._id]);
      } else if (byId[c.parent]) {
        byId[c.parent].replies.push(byId[c._id]);
      }
    });

    return { post: g.post, total: g.all.length, comments: roots };
  });

  return (
    <div className="flex flex-col gap-6">
      <Accordion>
        {groupsWithTree.map((g) => (
          <Accordion.Item key={g.post?._id} id={g.post?._id}>
            <Accordion.Heading>
              <Accordion.Trigger className="hover:bg-transparent data-[hovered=true]:bg-transparent">
                <div className="rounded-full px-4 py-1.5 gap-2 bg-orange-300 text-white dark:bg-warning-soft dark:text-warning-soft-foreground">
                  {g.post?.title} ({g.total})
                </div>
                <Accordion.Indicator>
                  <ChevronDown />
                </Accordion.Indicator>
              </Accordion.Trigger>
            </Accordion.Heading>
            <Accordion.Panel>
              <Accordion.Body className="relative">
                <div className="flex absolute right-0">
                  <Link
                    to={`/post/${g.post?._id}`}
                    className="text-green-500 text-lg hover:underline"
                  >
                    Ir al post
                  </Link>
                </div>
                {g.comments.map((c) => (
                  <CommentItem
                    key={c._id}
                    comment={c}
                    user={user}
                    replyingTo={replyingTo}
                    setReplyingTo={setReplyingTo}
                    handleLike={handleLike}
                    showPostTitle={false}
                  />
                ))}
              </Accordion.Body>
            </Accordion.Panel>
          </Accordion.Item>
        ))}
      </Accordion>
    </div>
  );
};

export default CommentsProfile;
