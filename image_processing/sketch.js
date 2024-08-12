/////////////////////////////////////
// COURSERA GRAPHICS PROGRAMMING
/////////////////////////////////////
var video;
var button;
var snapshotTaken = false
var buffer
var image_width = 160
var image_height = 120
var snapshot_x = 50
var snapshot_y = 50

function setup() {
    createCanvas(1000, 800);
    // pixelDensity(1);
    video = createCapture(VIDEO);
    //video.size(160,120);
    video.hide();
    button = createButton("Snapshot")
    button.mouseClicked(takeSnapshot)
    button.size(100,50)
    button.position(width/2,0)
    buffer = createImage(image_width,image_height)

}
////////////////////////////////////
function draw() {
    background(255);
    textFont('Callibri',15)
    
    if(snapshotTaken == false)
    {
        push()
        text("Webcam Footage",snapshot_x,snapshot_y-10)
        // translate(width,0)
        // scale(-1,1)
        image(video, snapshot_x, snapshot_y,image_width,image_height,true);
        pop()
    }
    else
    {
        image(buffer,snapshot_x,snapshot_y,image_width,image_height)
        drawTextCaptions()
        greyscale(buffer)
    }
    

}

function takeSnapshot()
{
    snapshotTaken = true
    buffer = video.get()
    button.hide()
}

function greyscale(buffer)
{

}

function drawTextCaptions()
{
    text("Captured Image",snapshot_x,snapshot_y-10)
    text("Greyscaled + Brightness",snapshot_x + image_width+20,snapshot_y-10)
}