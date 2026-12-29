/* The sample collection: a year of notes from a railway lost property office.
   The office, the town and everyone in it are invented.
   A line is a letter for the kind of thing, a star if it was claimed, and the note. */
import type { Item } from "./collection";

const KIND: Record<string, string> = { u: "umbrella", g: "glove", c: "clothing", b: "book", l: "letter", m: "music", a: "animal", t: "toy", f: "food", o: "other" };

const YEAR = [
`o New daybook. The old one was handed in twice by people who thought it was lost.
u* Black umbrella from the 8.14. Mr Penhallow's. He was back for it before I had finished the label.
g Left glove, brown wool. Put on the shelf with the other left gloves.
o One wooden heron, life size, waiting room. It was facing the wall.
g Left glove, grey, child's. A biscuit in the thumb.
f Half a fruit cake in a hat box. The hat was not included.
m A tuba, on the rack of the 6.50. How does a person walk away from a tuba.
c* Scarf, eleven feet long. The owner asked if we had found the other end.
b Tide tables for a harbour I cannot find on any map.
t One jigsaw piece, mostly sky.
g* Pair of red mittens on a string. The string did its job. The child had left the whole coat.
c The coat belonging to the mittens. Nobody has come back for the coat.
o Set of teeth in a clean handkerchief. Lower.
l Envelope addressed to "The Man in the Green Hat, Platform 2". Placed in the window.
u Umbrella, tartan, does not open. Labelled as a walking stick.
f* Jar of pickled onions. Claimed within the hour by a woman who counted them.
a A cat in the parcels cage, grey, no collar. Nobody lost it. It came in on its own business.
o White pawn, left standing on my counter after the 8.14. No sign of a board.
g Left glove, leather, driver's.
l* Letter marked urgent, posted in the ticket machine. Forwarded.
b* Library book on bees, nine weeks overdue. Miss Quill from the library collected it herself and did not say thank you to the shelf.
c Bowler hat with a train ticket in the band. Return half, never used.
o A door handle. Mr Orrin has checked all of ours.
t Toy ambulance with a plaster on it.
g Glove, left, green. I have begun to wonder where the right hands are going.
m Sheet music for a waltz, last page missing. Dot hummed an ending.
f A single egg, boiled, in a sock.
f Porridge in a flask, set. The flask is now also a mould.
o Second pawn, black this time, set down facing the white one. I moved nothing.
u* Mr Penhallow's umbrella, 8.14. He says he only puts it down to think.
c Slipper. It had snowed.
a* Budgerigar, answered to Colonel. Collected by a colonel.
l Shopping list. "Eggs, string, apologise to Ruth." Pinned up in case.
b A guide to getting organised, volume two.
o Bag of keys, forty one. None of them opens the bag.
g Left glove, white, evening wear, smelling of oranges.
t Doll without a face. Turned it round out of respect.
o Pawn number three with a luggage label tied to its neck. It reads "Your move".
m The tuba is still here. I have written to three brass bands.
c* Dinner jacket. The gentleman had gone to the dinner without it and came back to tell me how that went.
f Tin of travel sweets welded into one sweet.
u Umbrella, clear plastic, child's. Rain all day, and still they leave them.
o Spirit level. The counter is not level.
l* A love letter, unsigned. Collected by a woman who read it at the hatch and said it was not for her either.
b Crossword book, every answer filled in, all of them wrong and all of them fitting.
o I found a chessboard in the unclaimed box from before my time. Set out the pawns as they had been left, and moved one.
g Glove, right. A right one. Dot rang the bell.
a The cat has been asked to leave. The cat has declined.
o Alarm clock, ringing. Platform 3 thought it was a drill.
c Sou'wester, dry. Its owner presumably is not.
t Marble, green, the size of a plum. Rolled itself in under the door.
u Golf umbrella from an address with no golf course.
o The pawn I moved was answered overnight. A black knight stood beside my kettle.
f* Birthday cake, candles in. Claimed by a boy who asked us not to look at the number.
o Barometer, stuck on Fair.
l Postcard with a picture of this station, sent from this station, to this station. "Wish you were here."
g Left glove, knitted, seven fingers. Somebody lost interest or gained it.
b* Hymn book used to press a fern. The fern was the important part.
c One sock. We do not take socks. We have one sock.`,

`u* Penhallow umbrella. He has offered to pay rent on the hook.
o White bishop on the counter, and my own side is in trouble already.
g Left glove, sheepskin.
l Valentine, no name, found under bench 4. The bench has not been told.
m Tuba, week six. A band wrote back to say theirs is present and correct.
f Heart shaped box of chocolates with every one bitten and put back.
o A sundial, handed in at night.
c* Wedding veil. The mother of the bride ran the length of platform 1. I ran to meet her.
b* Timetable from another country, much annotated. The owner wept a little and said it was a good railway.
t Clockwork mouse. The cat and I have come to an agreement about it.
g Pair of gloves, matched, clean. Suspicious.
u Umbrella with a duck's head. The duck looks let down.
a We have been calling the cat Timetable, because it is not one either.
o Snow globe. It has been snowing in there since Doncaster, says the guard.
l Envelope containing a smaller envelope, and so on. The last one held a stamp.
o Whoever plays white has very neat handwriting. The label says "Take your time. I have a season ticket."
o Ruler with the first inch missing. It explains a letter we had from a carpenter.
f Flask of soup, still hot. Third class compartment, nobody in it.
c Cardigan with somebody else's name sewn over somebody else's name.
g Left glove, black. Shelf nearly full.
o* Spectacles. She had to be led to the counter and could not see that we had them.
b Novel with the last chapter cut out neatly and a note saying "Trust me."
t* Bear, one eye, first class. The parents had already told a story about where he was. I kept to it.
o Stepladder. Two steps.
m* Violin case. There was a violin in it, which is not something you can assume.
u Black umbrella, quite ordinary. I checked it twice for Penhallow.
l Letter from a bank to a horse.
o A bag of sand labelled "Sand".
c Pyjama trousers on the 7.32. He must have noticed by now.
f Sandwich, unlabelled, unidentified, unsafe.
a* Tortoise, handed in on the ninth, claimed on the tenth. It had been on its way home at its own speed.
o I took a bishop with a knight and hid the board from Mr Orrin when he came round with the rota.
g Fingerless gloves. One is properly fingerless and the other has been made so.
b Diary with a lock. I have the key on ring 14, I think, and I have not tried.
o A crutch. I watched the platform for some time.
u* Umbrella, green, bone handle. The owner knew it by the sound it makes.
m Drumstick, one. The other half of a march.
t Kite, no wind for days.
l Ransom note for a garden gnome. No gnome yet.
c Top hat with a sandwich in it. There is a system some people have.
o* Garden gnome. See above. Reunited both parties, though I do not know which side I acted for.
m Harmonica in the key of C, clogged with toffee.
g Left glove, yellow, washing up. On a train.
o Bathroom scales. I am not writing down what they said.
f Lemon with a face drawn on it. Kept on the sill.
b Cookery book, soup pages only.
u Umbrella turned inside out and folded that way with some care.
o* A tooth, small, wrapped. The father paid me a coin for it, which I am told is backwards.
c* Left boot. The right one walked in with him.
l "Dear Sir, I left it on the 5.15. You will know it when you see it." We have looked.
a A snail in a matchbox marked First Class.
o She has taken my knight. I say she because Dot saw a blue coat at the hatch before eight.
t Pack of cards with five aces. Someone will be relieved it is here.
g Glove shelf reorganised. Fifty one left, two right.
o Lampshade, worn.
u Child's umbrella with ears.
f* Wheel of cheese, seven pounds. It was claimed by the smell of it, he said, from the car park.
m The tuba makes a fair umbrella stand. Temporary.`,

`o Lost: one hour. The clocks went on and a man asked if we had it.
u* Mr Penhallow, 8.14, umbrella. He has started bringing me a bun.
c Raincoat left on the one dry day we have had.
b* Bird book with ticks beside every bird and one entry in ink: "Not sure. Beautiful."
o The blue coat was on the 8.14. By the time I had my own coat off there was a rook on the counter.
g Left glove, navy.
a Pigeon in the parcels office. Did not have a ticket. Few of them do.
t Wooden train left on a train.
l Letter returned from the dead letter office, addressed to the dead letter office.
f Bag of flour with a small hole in it. We followed the line back to platform 4.
m Tambourine. We know who found it because we heard her coming.
u Umbrella, polka dots.
o Artificial grass, one square yard, watered.
c* Judge's wig. Collected by a very young man who said it was not a costume and then that it was.
o* Hearing aid. I had to write everything down for him and he laughed at my spelling.
b Dictionary, M to P. Dot has been using words from it all week.
g Mittens, three. A set, says the label.
l* Exam paper, unopened. The headmaster came himself with a satchel and a chain.
u Umbrella with a compass in the handle. North is wrong.
t* Rabbit made from a towel. The girl unfolded him to check and folded him again.
o Metal detector. I expect they have lost the thing that finds things.
f Bunch of asparagus with a season ticket holder's name on every stem.
a* Ferret, in a sleeve. The sleeve was in a jacket and the jacket was in a hurry.
o Lost a rook of my own, deservedly. The label said "Sorry". She was not.
c Apron, "World's Second Best Cook".
m* Metronome, still going when it got here. Its owner arrived in time.
g Left glove, suede, a phone number inside. The number rings in our own waiting room.
a A moth hatched in the hat box and has the look of having paid for the hat.
o Bucket, no hole, contrary to the song.
b Atlas with one country coloured in by hand.
l Blank postcard, stamped and posted. Best news they could think of.
u Umbrella, burgundy, name of a hotel that burned down.
o Twelve identical hats' worth of hat stand. No hats.
t Yo-yo at the end of its string.
a Timetable the cat has learned the 8.14. It sits by the hatch from eight.
c* Cricket jumper. He said it was lucky, and that losing it had been the unlucky part.
f Tin with no label. We take turns to guess. Mr Orrin says peaches.
o Weighing machine for letters, slightly too kind.
g* Baby's glove, so small the porter thought it was a seed packet. Claimed.
o She wore the blue coat again and dropped a glove, a right one. I have not put it on the shelf.
u Umbrella, black, wet. Rain stopped at noon.
b Logbook of a balloon flight, last entry "Trees".
l Birthday card, "Now you are 100", with a question mark added.
m Tuba. A boy asked to blow it. The 11.05 left early.
o Bowling ball, no fingers' worth of holes. Possibly not a bowling ball.
c Ballet shoe, size eleven.
t Rocking horse, one careful owner, teeth marks.
o* Wallet. Everything still in it, and he counted it in front of the woman who had handed it in. She had come to see his face.
f Hot cross bun, cold, indifferent.
u* Umbrella, grey silk. She said it had been her aunt's and shook it at me exactly as an aunt would.
a Beetle in a jam jar with air holes and a view.
g Left glove, tweed. The shelf has bowed.
o Sign reading "Back in five minutes". No telling when.
b* Sketchbook. All the drawings are of people asleep on trains. Three of them are Mr Orrin.
o Checked twice this week, and I am still in the game.
l* Prescription, handwriting unreadable. The chemist collected it and could not read it either.
c Belt with extra holes in both directions.
o Ship's bell. Rang itself when the express went through.
t Domino, double blank.`,

`u Umbrella from the first, black. April has opened as it means to go on.
u* Mr Penhallow's. I now hang it up before he has gone.
o Whoopee cushion on the stationmaster's chair, handed in by the stationmaster.
u Brolly, bright yellow, the sort a schoolteacher would trust.
c Wellington boot full of rain.
a Duckling, following the 9.40. Walked back to the canal by me.
u Umbrella, two ribs gone. It has done its best.
l Letter with the ink washed off. Only "yours" is left.
b A book about deserts, soaked.
u* Brolly, blue, claimed by a man already carrying one. He said that was the spare.
g Left glove, wet.
o Her queen came out on Tuesday, and I spent my lunch looking at it.
t Paper boat, folded from a first class menu.
u Umbrella with a whistle in the handle. The 10.22 left when I tried it.
m* Clarinet in two pieces from two different trains.
f Simnel cake with ten balls on it. There should be eleven, Dot says, or possibly twelve.
u Gamp, enormous, older than the station.
c* Oilskin coat. In the pocket, a dry match, of which he was very proud.
o Rain gauge, overflowing. I have written down what it said before I emptied it.
u Umbrella, pink. A downpour from ten until four.
a Frog on platform 2. Seemed to know where it was going.
b* Library book on rivers. Miss Quill says it was already like that.
u Umbrella, black.
u Umbrella, black, and next to it another. They had been left holding on to each other.
o* Glass eye, blue. He asked if it had seen anything.
l Letter beginning "By the time you read this the roof will be fixed".
g Left glove, waterproof, full of water, so in that sense it works.
t Rubber duck, first of the season.
b* Weather almanac. He came in dripping to say that April was meant to be fine.
u* Umbrella, tortoiseshell handle. She had walked from the next town in the drizzle rather than buy another.
o Sandbag. I put it by the door and by evening we were glad of it.
m Whistle, referee's. Mr Orrin wants it noted that it is not his.
c Straw hat. Somebody still believes in it.
u Umbrella with no cloth, only spokes.
f Bag of rhubarb. No one ever comes back for rhubarb.
o I lost my queen and she left me a barley sugar.
u Brolly, clear, with a goldfish printed on it. The effect in heavy rain is very good.
a* Goldfish, live, in a bag, eleven inches from the umbrella with the goldfish on it. Separate owners. They have now met.
b Instruction manual for an umbrella. Nine languages.
l* Telegram, delivered here by mistake. "ARRIVED SAFELY STOP LEFT UMBRELLA ON TRAIN STOP".
u* The umbrella from the telegram.
g Pair of gloves, one inside the other for warmth.
c Bathing costume. Optimist, or a very sensible response.
t Watering can, tin, child's. Not needed.
o Ark, wooden, two of everything but only one giraffe.
u Umbrella, black, somebody's initials burned in the handle. P.E.W.
m Tuba emptied. Four pints. The roof above it wants looking at.
o Lifebelt from a ferry. We are eleven miles inland.
u Umbrella. I have run out of things to say about them.
b Poetry, thin, with a bus ticket at the one good poem.
f Sherbet, one solid block.
u* Mr Penhallow, twice in a day, which is a record. He went home without the bun as well.
o She came to the hatch herself. We talked about the drizzle for four minutes. Neither of us mentioned chess.
c Plastic rain hood, folded to the size of a stamp.
a Timetable came in wet and sat on the ledger. See smudge.
u Umbrella, tiny, from a drink. Logged it with the others.
l Note under the door: "Have you got my umbrella?" No name, no description, no hope.
u Brolly, navy, left in the umbrella stand of the waiting room, where I suppose it could be argued it was put.
g Left glove, lace.
o Sun came out and a man handed in a puddle, or said he had.
u Umbrella, last of the month, dry as a bone.`,

`o Maypole ribbon, forty feet. The pole is being looked for.
a Bee, one, on the sill. Moved with the timetable. The paper one.
u* Penhallow umbrella on a day of full sun. He says you never know. He of all people does.
c Morris dancer's bells, one leg. The other leg could be heard at the far end of town.
o Her pieces have me pinned. I wrote "Good" on a label and it took me until lunch.
b* Field guide to grasses. The owner described it by smell.
t Skipping rope, tied to a radiator with a proper bowline.
f Asparagus again. Same man. He has stopped labelling the stems.
m Dot has learned one note on the tuba. It is a good one.
l Invitation to a garden party held yesterday.
g Left glove, gardening, with a bulb in it. Potted the bulb.
o Rosette, third place, no category given.
o Magnifying glass. Handed in by a boy who had first looked at everything on the platform.
c* Sun hat, wide. She could not get it through the hatch and I had to open the door for it.
o* Hot air balloon basket. He wanted to know if we had the rest.
b Romance, water damaged from chapter nine, which Dot says is about right.
t* Cricket bat signed by a whole school.
a Two swallows in the parcels office. I have wedged the skylight.
u Parasol, paper, a small burn.
l* Proposal of marriage on the back of a seat ticket. Unsent. He took it and stood a while and got back on the train.
o Tent peg.
o Tent peg.
o Tent, no pegs.
f Picnic, complete, for six. No six.
c Clown's shoe, left, size thirty. I checked the shelf for a glove to match.
l Complaint about the station clock, dated tomorrow.
g Pair of driving gloves, left in the driver's cab. By the driver, so he says it does not count.
o I won a game. I had not known we were on the second. She had set the pieces out again without a word.
m Triangle. Somebody in an orchestra has eighty bars to notice.
b Exercise book, French verbs, each one conjugated with great sadness.
t Bucket and spade, new. The holiday must have begun without them.
a* Homing pigeon. It would not leave. Collected by bicycle.
o Compass, points at the tea urn.
l "To whoever finds this." Nothing else in the bottle.
c Cardigan, moss coloured, elbows gone. Smells of a shed and pipe smoke. Hung it by the stove.
f* Wedding cake, top tier. It travelled on my lap as far as the church.
o Brass plate, "In Memory of a Good Dog". Polished it.
u Umbrella, beach, eight feet across. Rests outside under itself.
b* Notebook of a man who counts wagons. He asked if I had counted any while I had it. I had.
o The bulb in the pot has a green tip.
a Hedgehog behind the tuba. Three of us now walk round it.
g Left glove, crocheted.
o Her name is Ines. She tunes pianos up and down the line, which is why the 8.14 on some days and not others.
t Jigsaw piece, sky. Not the same sky.
m Tuning fork on the counter beside a black pawn. It is an A. I did not log it as lost.
c Tie, painted with a trout.
l Seed catalogue with everything circled.
a The swallows have built in the tuba.
o Tuba closed to the public until further notice.
o Deckchair. Took three of us to log it.
f Ginger beer, exploded. Logging the bottle.
b Railway timetable, ours, with corrections. The corrections are right.
u* Umbrella, black with a silver band. The owner is ninety four and had it before she had teeth, she said, and now again.
o Sundial's owner wrote to ask what time we close.
c Swimming goggles, prescription.
t* Toy telephone. The child asked whether anyone had rung.
g A left glove was claimed today, green wool. It was the wrong one but he was so pleased.`,

`b* Guide to the constellations. She had marked the ones you can see from the 22.40.
a Four eggs in the tuba.
u Umbrella left by a cricketer. He knew.
o Ice skates. June.
c* Panama hat, sat on. The man who had sat on it brought it in and the man who owned it forgave him at the hatch.
t Butterfly net with a hole the size of a butterfly.
f Punnet of strawberries. The label says "do not log", in my own hand.
o Ines beat me in nineteen moves and stayed to show me where it went wrong. It went wrong early.
l Letter in green ink about the last letter in green ink.
g Left glove, cycling.
m Ukulele with three strings and a list of songs that need only those.
o A bench. Somebody had left a bench on platform 5. It is not one of ours. It is better.
b Cheap thriller, murderer's name underlined on page 3 by a previous reader.
c Kilt pin.
o Trowel. The bulb has come up a lily, orange, slightly ridiculous.
a Hatched. Mr Orrin has moved his meetings.
t* Kite again, this time with wind in it. Two boys, one string, a good deal of shouting.
g Falconer's glove. We looked up.
o* Prosthetic hand, right. I thought of the shelf. He tried a green one on for me and we both had to sit down.
l* Lottery slip. Checked it together. No.
f Ice cream, reported lost, by a child, at the scene.
u Sunshade from a pram.
c* Mortar board. Thrown in the air at the college and came down here, so far as we can tell.
b* The complete works of somebody, volumes one to nine. The owner had been reading ten.
o Croquet mallet.
o Croquet hoop, bent. I would say the two are related.
m Accordion. It sighed when I put it on the shelf.
g Left glove, boxing.
t Snorkel, found in the ticket hall.
a* Hen. She had laid on the 7.05 and there was some debate about who owned what.
f* The egg from the 7.05.
o Longest day. Nobody lost anything until ten at night, then a man lost his temper and came back for it with an apology.
l Map drawn on a napkin with an X. The X is us.
c Waistcoat with a watch chain leading to a potato.
o Theodolite. Somebody is guessing at a road.
u* Mr Penhallow's umbrella. He asked after my game. I had not told him about any game.
b School report. "Easily lost."
c Swimming trunks on the cricket special.
t Hoop, wooden, rolled in unaccompanied.
o Ines has a flask with two cups. I had assumed it always had two cups.
a The young swallows look over the rim of the tuba when the express goes by, like people at a balcony.
m* Bagpipes. Claimed. Nobody asked him to describe them further.
c Beach towel with somebody else's hotel on it.
f Pork pie, whole, with a flag in it. We did not know whose country.
o Blackboard. One side says "Do not wipe". The other side has been wiped.
g* Two gloves, claimed by two sisters who had one each.
l* Passport, handed in at 9.10 for the 9.12. I have not run like that for years.
o Fishing rod, licence, stool, flask, hat. No fisherman. Rang the river. He was asleep.
b Pamphlet, "Is There Life After Work". Mr Orrin has borrowed it.
t Spinning top. It went for two minutes ten on the counter.
o Sundial again. A different one.
c Sock, the other one. We have a pair. I do not know who to tell.
u Parasol with a fringe. One tassel short.
a Swallows gone by Friday. Left the tuba in a state.
o Washed the tuba.
f Bag of cherries with a note that says "for the lost property man". Logged, then ate.
m Conductor's baton, snapped. A strong passage, I expect.
l Postcard from a lighthouse. "Quiet here. Flashing."
o Half a rowing boat, or a very odd bookcase.
b Sheet of stamps used as a bookmark at the last page. Finished it, then.`,

`o Bucket of sea. It was handed in as a bucket.
c Bathing cap with rubber flowers.
t Beach ball, still full of somebody's breath.
o* Suitcase, brown. In it another man's holiday. They met here at noon and swapped, and compared weather.
u* Penhallow. Umbrella. Not a cloud in a fortnight.
f Stick of rock with the name of a town running through it. Not a town on this line.
a Crab, on the 16.20. It took the side exit.
g Left glove, in July.
b* Phrase book. She found the page for "I have lost my phrase book" and read it to me.
m The tuba has gone to the seaside with the town band for a fortnight. Signed out properly.
l Eleven postcards, all written, none stamped. Stamped them.
o Ines is tuning in the hill villages until the end of the month. The board is as she left it.
c Sandal, left.
c Sandal, left, not the same.
t Windmill on a stick. I put it in the ventilator and it has not stopped.
o Oar.
f Melon, ripe. Then, by Thursday, very ripe.
o Lawnmower, running.
b Summer reading list. All of it crossed off except "Rest".
o Shell. If you hold it to your ear you can hear the 11.05.
a* Parrot. It told me the owner's address, and then a good deal more.
u Umbrella used as a cricket stump.
l* Camp letter. "Dear Mum, please ignore my last letter." We had the last letter too.
c Hawaiian shirt, extra large. Mr Orrin tried it against himself when he thought the blind was down.
o* Wedding ring, in the soap dish of the washroom. He had driven back sixty miles and could not speak at first.
t Frisbee, chewed.
m Radio, tuned between two stations, playing both.
g Mitten, one, very lost.
o Quiet day. Dusted the heron.
f Thermos of tea made with sea water. A mistake somebody made only once.
b Book of saints with a gas bill in it.
o A postcard for me, from a village with one piano. It says "Knight to bishop five" and that the piano has a mouse in it.
c Snorkelling fin. Left. There is a pattern on this railway.
a Wasp in a jar, furious. Released it on the far platform and walked back quickly.
t* Sandcastle flag. He needed that one.
u Umbrella, straw, from Bali or a garden centre.
u Umbrella, black, used all month as a pointer by a man giving a tour of the station.
l Letter to the editor, very angry, about the weather in general.
o* False leg. Its owner hopped off at the next stop, having noticed.
o Moved my knight. Wrote my answer on a card and then wrote another card about nothing much. Posted the second.
f Ice lolly stick with half a joke. "Because he was outstanding in his field."
b* Cookery notebook, three generations of handwriting. I kept it in the safe overnight.
c Sunglasses. Nine pairs this week, all of them on the seat, all of them sat on.
m Kazoo.
o Thunder without rain. Everyone at the windows, and not a thing handed in.
t Deck of snap, with one card replaced by a drawing of a cow.
a The cat has stopped waiting for the 8.14. It checks at nine, in case.
o Roller skate, one, travelling at speed.
g Left glove, oven.
o* Pram, empty. A bad four minutes until the grandmother came round the corner with the baby on her hip.
l Bill from a tailor for "letting out, again".
f* Three dozen sausages for a wedding, claimed by a groom with one shoe on.
o She sent the mouse's regards. The postcard has a coffee ring on it, and I find I have read it standing up twice.
b Astronomy for Beginners, with corrections by somebody who was not one.
c Pith helmet. No questions asked, none answered.
u Umbrella, black. A light drizzle at teatime and there it was, like a mushroom.
t Model glider, landed on the roof some years ago and came down today.
m* Tuba returned from the seaside with sand in it and a rosette on it. Second place.
o Rang the seaside to ask who came first.`,

`o Ines is back on the 8.14. She brought the mouse's photograph. It is a photograph of a piano.
a The cat ran the length of the platform. I walked it, quite fast.
u Umbrella, white lace, wedding.
c* Flat cap. He had been wearing his brother's by mistake for a week and neither had liked to say.
t Boat, balsa, HMS something. Washed up in the gents.
f Tomatoes, nine pounds, "Please Take". So not lost at all. Took some.
b Puzzle book with a page torn out and an apology in its place.
g Left glove, motorcycle.
l Holiday request form, unsigned, for this week. Poor soul.
m Castanet. Clicks alone.
o* Camera. We had to develop the last picture to find the owner. It was of the seat he left it on.
o Garden fork.
c Lederhosen, embroidered, worn with evident joy.
b* Miss Quill came for a library book and stayed for tea. She has read everything on my shelf that I have not.
u* Mr Penhallow. The umbrella had a label on it already in his own writing. "Mr Penhallow, c/o Lost Property".
t Marbles, bag of. He had not lost them, he said, he was resting them.
o Butter dish, monogrammed. The butter had also been monogrammed.
a* Greyhound. Fastest claim on record.
f Marrow with a rosette. Prize winning. Who leaves a prize winner.
o* The marrow's owner. He wanted to know if anyone had tampered with it.
l A single page, numbered 212. It is about a man looking for page 213.
c Bridesmaid's shoe, dyed to match something regrettable.
o Ines and I agreed a draw. We both had better moves. I could see hers and I think she could see mine.
m Song written on a paper bag. Three verses about a level crossing.
g Left glove, latex. Did not enquire.
b Ledger of a village shop, one entry a day for a year, the last one "Closed to go and see the sea".
t Tricycle parked properly in the bicycle rack with a daisy chain through the spokes.
u Umbrella. Hot day. It had been used as a tent by a small person who left crumbs.
o Anvil. Mr Orrin and the porter are not speaking.
o* Anvil claimed. He picked it up with one hand and said "There you are".
f Honey, one jar, and later the bees' regards.
c Blindfold. Platform 1, near the edge. Moved the bench across.
a Grasshopper on the ledger. Four lines written round it.
l* Will, last and testament. The old gentleman said he had only wanted to change the part about the clock.
o* The clock. He left it here on purpose, he says, for the wall. It loses four minutes and nobody minds.
b Birdwatcher's notebook. The final page says it was only a glove.
b Teach Yourself Sleep, on tape, still running.
m Gramophone needle, found by foot.
t Doll's house with the lights on.
o Lost property open day. Nine visitors, and four of them left something.
u* Umbrella from the open day.
c* Cardigan from the open day.
f Sandwiches from the open day, uneaten, which I take personally.
g A pair of gloves from the open day, tied in a bow, for the shelf, with love from Dot's mother.
o Periscope.
l Crossword entered for a competition. One clue blank. It was "misplaced", nine letters. No, it was four.
a* White rabbit, late for something.
o Ines asked what I do with things nobody comes for. I said I keep them. She said that was not what the regulations say. She has read the regulations.
b Train spotter's notebook, one train, seen daily, "still there".
t Catapult, confiscated by a grandmother and left by her with an air of triumph.
c Scarf in the football colours of a team that no longer exists.
m The tuba has been polished. No one will admit to it.
f Birthday candle, number 7, blown out.
o Typewriter without an E.
l Ltter from th ownr of th typwritr. Rturning it at onc.
u Umbrella, brown, a perfect fit for the walking stick stand. Let it stay.
o Dot is back to school next week. She has labelled everything, including me.`,

`t Pencil case, one day old, bitten already.
b* French grammar. "Je suis perdu", he said at the counter, and got full marks from me.
c School blazer, with room for growth on all sides.
u* Penhallow umbrella on the 8.14, bun on the counter, exact change of courtesies.
g Left glove, first of autumn.
o Conker, varnished, a champion by the look of the string.
f Apple with one bite out and a name on it. Teacher's.
l Sick note signed by the patient.
m Recorder. There will be others.
m Recorder.
m Recorder, chewed, with a tune still stuck in it.
l Permission slip for a trip to this office. Signed. We had twenty six of them and I showed them the heron.
c PE kit. We opened the window.
a Spider in the A to E drawer. Large. Refiled E.
o New game. She lets me have white now on Mondays.
b* Geometry set and book. The compass had drawn a circle on the seat and the guard would like a word.
t* Football. Kicked in, not handed in.
o Globe. Someone has added an island.
l* Reference for a job. The applicant ran in, read it, and thanked us more than was needed. It was a very good reference.
c Tie, school, tied. I think he takes it off over his head.
f Lunch. Fifteen lunches. September.
u Umbrella, black, with a hole you could post a letter through. Somebody had.
l The letter from the umbrella. It says the umbrella has a hole.
g Left mitten with a name tape. The name is Right.
o* Trophy, "Most Improved". She said she had put it down for a second to do better.
b Book of baby names, all crossed out but Kevin.
f Pear, perfect, for about an hour.
a* Hamster. In the interest of the children I will say it was asleep.
m* Cello. It had its own ticket. It stayed on the train and the cellist did not.
o Ines tuned the waiting room piano while she waited for the 17.10. She let the 17.10 go.
c Duffel coat, one toggle replaced with a cork.
t Yo-yo, competent.
o Four walking sticks on one train and nobody limping.
f Blackberries in a hat. Hat ruined. Worth it.
u Brolly, tartan, sibling to the one from January.
o Swallows have gone from the whole station, all in one morning. The wires look unfinished.
l "Gone to the shops, back soon." Found in a suitcase in the left luggage of an express.
b* Sketches for a bridge. He looked at my tea tray, turned one of the sketches the other way up and thanked me.
g Left glove, kid leather, buttoned.
o Stuffed pike in a glass case, looking as though it had missed its stop.
o Lens cap. I took a picture of it with nothing.
m Somebody asked about the tuba by telephone and hung up when I said yes, we have it.
c* Uniform jacket, ours. The guard had been cold since Tuesday and too proud to say.
a The cat has a second family at the signal box. I saw it there answering to Gerald.
t Papier mache volcano. Dormant when received.
o* Telescope. She pointed it at the hatch from platform 6 and saw it on my shelf.
f Jam, damson, with my name on the label. The writing is very neat.
l Prize draw. We have won a carpet, if we are Mrs Vane.
u Umbrella. First proper rain for weeks. The roof held.
o Hourglass, one hour. It is four minutes out as well. I have put it by the clock.
b Volume two of the guide to getting organised, again. I am starting to think volume one is a myth.
c Hat with a feather. Timetable, or Gerald, has the feather.
o I asked Ines how she can tell when a string is right. She said you stop wanting to touch it.
g* Glove, right, claimed by a lady with a left. The shelf looked on.
o Bell from a bicycle. We listened for the bicycle.
t Paper aeroplane from the footbridge, "Test 14", with notes.
m Bugle call written on a cuff.
l* Rent book. She said she had looked everywhere, and we were everywhere.`,

`u* Mr Penhallow, 8.14. He has a cold. I sent the umbrella home round his arm.
c Muffler, home made, by somebody's first try at it.
o Pumpkin, unlit.
g Left glove, black.
g Left glove, black, different black.
f Toffee apple stuck to a season ticket.
l Letter to a landlord about a noise. A second page, describing the noise. I read it aloud and Dot had to leave.
a Moth in the coat rack. Eating well.
b Ghost stories, left open face down at the 23.10, which is where I would have stopped too.
o A man came for the tuba. He could not say what colour the case was. He was very polite about it.
t Mask, wolf. Mask, sheep. They had been sharing a seat.
u Umbrella, blue, given up on in the middle of being opened.
o Broom. Halloween, or somebody sweeping.
m* Double bass, which had been under the tarpaulin on platform 4 all week being mistaken for a man.
c Cape, reversible, black on one side and more black on the other.
u Umbrella, bat shaped.
o Ines has not been on the 8.14 this week. The piano at the school has been dropped, I am told, and she is seeing to it.
l* Telegram for a passenger already gone. I telephoned ahead and they read it to her on the platform at the next stop. Good news.
f Soup, in a hot water bottle.
g Left glove, tartan. Dot is home for half term and has counted. Ninety three left, five right.
b* Cloud atlas. He said he had it with him in the drizzle and there was only the one kind.
o Skull. Plaster. The medical student said sorry to it as well as to me.
o* The skull's jaw, one train later.
a Bat in the clock. The clock now loses six.
c Wellington, right. After all this time.
t* Doll, soaked to the skin. Dried her on the stove rail and the girl said she looked older.
g* Hawking glove collected at last. He says the bird walked home.
u Umbrella blown in through the open door by itself. I logged the wind as the finder.
m Organ pipe, middle C. Mr Orrin blew down it to see and three taxis arrived.
o Move from Ines by post. She has taken my rook and drawn a small hat on the postcard, on me, I think.
l Bill for one ghost, removal of. Unpaid.
f Bag of chestnuts, warm when they reached me and gone when Mr Orrin did.
b Manual for a car from before cars had doors.
g Child's mittens clipped to nothing.
c* Fur hat. I had been stroking it for some minutes when the owner came. We both said it had seemed cold.
o Lantern. Lit it. The far end of the shelves goes back further than I had believed.
o Found at the far end of the shelves: one cricket pavilion clock, eleven canes, a font.
u Umbrella, green, canvas, painter's.
t Apple bobbing set. It is a bucket.
a* Owl, tame, in a carpet bag. The porter handed it over at arm's length. So did I.
t Marionette, thoroughly knotted. Dot freed one arm and it waved.
l A card pushed under the hatch: "Is the tuba all right?" It does not say from whom.
o I put a card in the window. "The tuba is well."
m* Song sheets for the Sunday school, forty copies, and one with better words.
f Pie with a tooth mark matching the teeth from January. Tried them. They match.
u* Umbrella, long, thin, like its owner.
b Dream diary. The last dream is about losing the dream diary.
o Clocks went back. The man who lost an hour in March came in for it. I gave him a form.
c Overcoat with a poem in the lining, sewn, not written.
o Ines came by at closing with a hammer, a felt wedge and a black eye from a grand piano. I made the tea badly.
g Left glove, astronaut, dressing up.
l Fan letter to the tuba.
o Wheel. One. The vehicle has carried on.
t Stilts. Handed in by two people, one above the other.
a Timetable on the stove rail between the doll's stockings.
u Umbrella. Horizontal rain. I doubt it helped him.
f Bonfire toffee, one slab, and a hammer of its own.
o Guy, stuffed, in a first class seat with a ticket. The inspector had clipped it.`,

`o Spent rocket. Came down through the parcels office roof, which had only just been mended.
u Umbrella, black, November.
u Umbrella, black, also November.
u* Mr Penhallow's. He has put a small brass hook up at the hatch himself, with proper screws.
g Left glove, grey.
c* Balaclava. He put it on to show me it was his. I had to take his word.
l Letter from a school. The cello has been invited back and the boy is to be spoken to.
f Parkin, wrapped in a page of sums.
u Umbrella, black. Drizzle that did not think it was worth being rain.
o Ines says I have been playing the same mistake since June and that she has grown attached to it.
b* Local history, volume on this station. It says the lost property office closed long ago. The author came for it. We did not raise the matter.
u Brolly, brown. Fog.
a Fog so thick a heron came in and stood by ours.
o Fog lamp. Could not see who handed it in.
m Foghorn, hand operated. Mr Orrin has it. We know where Mr Orrin is.
g Left glove. I could not see the colour until noon.
t Torch, tin, no battery, a drawing of a battery inside.
u Umbrella, silver. A downpour, then hail, then a man selling umbrellas, then hail.
c Trousers, waterproof, one leg.
l "Sorry I missed you", from the post office, to the post office.
o Hot water bottle in a knitted coat, still warm. I held on to it until the end of the shift, in case.
o Weather vane, still correct.
u* Umbrella, checked. She had it back open before she was out of the building and took the sign off its hook.
f Mince pie, first of the season, too early, agreed by all.
b Knitting pattern with one instruction underlined four times. "Do not cast off."
g Pair of gloves, knitted, too large for anyone I know, left on my counter with no name. They fit.
o They fit very well.
c Long johns, flag of surrender on the 12.40.
u Umbrella, black, monogram. P.E.W. again. It is the same one as April. It has been away and come back.
a* Dog, wet, enormous, answered to every name we tried.
t Jigsaw piece. Sky. That is five. They go together, and I have begun on the edge of the counter.
l* Theatre tickets for that evening. She made it by the second act and wrote to say who did it.
m Tuba. A woman stood across the platform looking in at the window for the length of the stopping train, then got on it.
l A long letter, eight pages, that ends "but I will tell you when I see you".
o* Medal. He said it was for swimming, and I did not ask why his hand shook.
u Umbrella, red, the one bright thing on the 7.32.
b Hotel register, all guests called Smith but one, who signs as Smythe.
f Tin of peaches. The unlabelled one, opened at last. Mr Orrin was right and has been unbearable.
o Ines taught me to hear when two strings disagree. It is a sort of slow wobble. I can hear it now in the station bell and I cannot tell the bell.
g Left glove, silk.
u Umbrella, blown out, pushed into the bin and handed in from the bin by a tidy child.
c* Boots. He had taken them off to be comfortable and got off to be on time.
o Candlestick, lead piping, rope. Dot wants it known that she has a theory.
a Robin on the counter as if it had an appointment.
l* Birth certificate. The baby came with them to collect it and was sick on the ledger. See stain.
u* Umbrella, violet. The widow said she did not like it, never had, and held it with both hands.
t Puppet, a policeman. No crocodile.
a Mouse in the piano. I wrote to tell Ines and she wrote back at once with its name.
m* Tin whistle. He played it to prove ownership. Three people missed their train and did not complain.
f Black pudding in a violin case.
b Encyclopaedia, one volume, "Lighthouse to Lute". Read it. I now know a little about lots of L.
u Umbrella, black. Sleet.
o She adjourned the game with a sealed move, as they do in tournaments. The envelope is behind the clock and I have not held it up to the light.
o I have held it up to the light. It says "I knew you would".
g Left glove, grey. The mate, I think, of nothing.
c Tea towel printed with the counties. One county ironed off.
u Umbrella, last hook on the rail. After this they go in the bath.
l Advertisement torn from a paper: "LOST. Tuba. Did not mean it."`,

`f Advent calendar, all the doors open. First of December.
u* Mr Penhallow. It was his birthday, so I had put a ribbon on the umbrella. He has gone out with it on.
o Answered the advertisement.
g Left glove, white. Frost.
c* Father Christmas's beard. He came round the back.
t* Sledge. Ten children, one owner, a long discussion.
o Snow shovel, handed in through the drift it was needed for.
l Letter to the North Pole with insufficient postage. Made it up out of the tin.
o Tree, eight feet, dropped from a taxi. Stood it in the waiting room with the lost baubles, of which it turns out we have a hundred and six.
b Carols, descant only. A choir somewhere is all bottom.
a Reindeer. It was a dog. It was dressed.
f Turkey, frozen, travelling alone.
t* Bear, one eye, first class. The same bear. He has been abroad since February, I told them.
u Umbrella, black, snow on it. It suits them.
o The heron has been given a scarf, the eleven foot one's cousin. Nobody will admit to that either.
m* The tuba. She is small and about seventy. She said she had put it on the rack in January meaning to be done with it, and had not had a quiet night since.
o I told her about the swallows. She looked inside for a while. She said she would not wash it again just yet.
m We heard it from the footbridge, one long note, all the way to the tunnel.
g Gloves, three left, one bag. Somebody's whole winter.
c Party hat, paper, worn home and then not.
l Cards for the whole of one street, except number 9. I have written number 9 a card.
t Box marked "Fragile", rattling. Was fragile.
f* Goose, for a table of twelve. He kissed the porter.
u Brolly with sleigh bells sewn round the edge.
o Ines has finished every piano on the line for the carol services. She slept from Marram to the terminus and back again, and I had the guard leave her be.
m Sleigh bells, off the umbrella.
b* Library book, forty years overdue. Miss Quill looked at the date stamp and then at the old man, and said there was no fine on that one.
c Dressing gown, silk, with a cigar in the pocket and confetti in the other.
a* Kitten in a stocking. Not lost, being hidden. Returned it with my hands over my eyes.
o One chess king, white, laid on its side on my counter. I do not think she is resigning. I think she has gone to get her coat.
o She had gone to get her coat.
g Left glove, claimed! By a man with the right one in his pocket since January. Dot rang the bell until Mr Orrin came down.
l Note on the parcels cage: "The cat is called Gerald on Tuesdays and Thursdays. Kind regards, Signal Box."
t Jigsaw, finished, twenty two pieces, every one of them sky. There is a small bird in it that you cannot see until they are together.
m Handbell, G. Played our part of the carols by not having it.
f Pudding, on fire when handed in.
u* Umbrella, black. "No hurry", he had written on it, and there was not.
o Christmas Eve. Closed at four, opened at ten past four for a boy and his bear, closed again.
c* Slippers, new, still in the paper, left on the 15.50 by a man in tears about it. Sent them on with the driver of the 16.20.
o Ines came to the office for Christmas dinner. The tree, the heron, the cat, two chairs. She plays much worse when she is laughing.
l Thank you letter from the lady with the tuba. Written on the back of a waltz, last page.
b New diary, blank, name on the first page and nothing else. Lucky devil.
u Umbrella, enormous, with a hole cut for a chimney. Children, at a guess.
o Lost: one sundial, says a caller. Asked him which.
g The gloves that fit have been left on the 8.14. By me. I have filled in the form.
g* They were handed in by a woman in a blue coat, who asked me to describe them. It took me some time, and she let it.
a The cat has a collar now with two names on it.
f Walnuts, no cracker.
o* Nutcracker, no walnuts. Introduced them.
c Cufflink, the shape of a small train.
t New bicycle bell on an old bicycle. He had to show someone.
l Greetings card with a photograph of a couple nobody here knows, looking very happy. On the shelf by the clock.
u* Last umbrella of the year and it is Mr Penhallow's. I asked him, after all this time, why. He said the house is quiet and the bun is only an excuse as well.
o Mr Penhallow stayed for tea.
o Stocktaking. Ninety nine left gloves, six right, one heron, two sundials, no tuba.
b This daybook is full. If found, please return it to the lost property office, where somebody will be in.`,
];

const DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

/** Shares n notes among the days of a month, unevenly but always the same way. At most four a day. */
function spread(n: number, days: number, seed: number): number[] {
  const load = new Array<number>(days).fill(0);
  let x = seed * 7919 + 17;
  for (let placed = 0; placed < n;) {
    x = (x * 48271) % 2147483647;
    const d = x % days;
    if (load[d] < 4) { load[d]++; placed++; }
  }
  return load.flatMap((k, d) => new Array<number>(k).fill(d + 1));
}

const two = (n: number) => String(n).padStart(2, "0");
let id = 0;
/** Seven hundred notes, in order. */
export const daybook: readonly (Item & { date: string; fields: { kind: string; claimed: boolean } })[] = YEAR.flatMap((block, m) => {
  const lines = block.split("\n"), days = spread(lines.length, DAYS[m], m + 1);
  return lines.map((line, i) => {
    const [, k, star, text] = /^(\w)(\*?) (.+)$/.exec(line)!;
    return { id: String(++id), date: `${two(m + 1)}-${two(days[i])}`, fields: { kind: KIND[k], claimed: star === "*" }, text };
  });
});
