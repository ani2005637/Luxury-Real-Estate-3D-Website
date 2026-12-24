import { Loader } from './components/ui/Loader';
import { TopNav } from './components/ui/TopNav';
import { TimeSlider } from './components/ui/TimeSlider';
import { FloorPicker } from './components/ui/FloorPicker';
import { FloorDetailCard } from './components/ui/FloorDetailCard';
import { RoomTourUI } from './components/ui/RoomTourUI';
import { ArrivalUI } from './components/ui/ArrivalUI';
import { BookingModal } from './components/ui/BookingModal';
import { Experience } from './components/scene/Experience';

export default function App() {
  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#17130F]">
      <div className="absolute inset-0">
        <Experience />
      </div>

      <TopNav />
      <FloorPicker />
      <FloorDetailCard />
      <RoomTourUI />
      <ArrivalUI />
      <TimeSlider />
      <BookingModal />

      <Loader />
    </main>
  );
}
