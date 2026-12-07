import studentsHero from "../../assets/hero-students.jpg";

export default function HomeHeroVisual() {
  return (
    <div className="home-hero__visual" aria-hidden="true">
      <img src={studentsHero} alt="" />
    </div>
  );
}
