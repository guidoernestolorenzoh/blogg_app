import { Button } from "@heroui/react";
import { useAuthStore } from "../store/useAuthStore";
import { CircleCheckFill, CirclePlus } from "@gravity-ui/icons";

const Follow = ({ authorId, className, icon, variant }) => {
  const { user, toggleFollow } = useAuthStore();

  const isFollowing = user?.following?.some(
    (id) => id.toString() === authorId?.toString(),
  );

  const handleFollow = async () => {
    if (!user) return; // aquí luego ponemos la guarda de login
    await toggleFollow(authorId);
  };

  if (!authorId) return null;

  const iconFollowing = <CircleCheckFill className="size-6 text-green-400"/>;
  const iconFollow = <CirclePlus className="size-6"/>;
  return (
    <>
      {variant === "ghost" ? (
        <Button variant={variant} className={className} onPress={handleFollow}>
          
          {isFollowing ? iconFollowing : iconFollow}
        </Button>
      ) : (
        <Button variant={variant} className={className} onPress={handleFollow}>
          {icon}
          <span className="text-sm font-medium">
            {isFollowing ? "Following" : "Follow"}
          </span>
        </Button>
      )}
    </>
  );
};

export default Follow;
