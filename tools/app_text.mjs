// Text of the About page. Edit here, then run: node tools/build_app.mjs
export const ABOUT = (version) => `
<h1>About FokoLab</h1><p class="lead">FokoLab is a place to test your ideas about living things. You say what you expect. A mathematical model says what follows from its rules. Where the two differ, there is something to learn.</p>
<p>I am Chilperic Foko Kuate, a computational scientist in Düsseldorf. I build models of plants, metabolism and cells. FokoLab began as the tool I wanted for my own work. The name is short for Foko’s laboratory.</p>
<p style="margin-top:26px"><img src="site/assets/brand/fokolab-ink.svg?v=3" alt="The hand-written FokoLab logo: a leafy branch, two living cells for the letters o, and a fatty-acid chain" width="620" height="139" style="max-width:100%;height:auto"></p><p class="small quiet">How to read the logo: both o are living cells. The first holds its chromosomes, the second is dividing. The branch and the fatty-acid chain are the brackets &lt; &gt; of computer code. The L is a pair of axes: the red dots are a guess, the green line is what the model did.</p>
<p>Three of the models come from my research: <a href="run.html?m=liver-lipids">fat in the liver</a>, <a href="run.html?m=tcell-generations">T cells dividing</a> and <a href="run.html?m=leaf">C₃ and C₄ leaves</a>. You can read about the projects on <a href="https://chilperic.github.io/">my website</a>.</p>
<h2 id="limits">How far to trust it</h2>
<p><b>The arithmetic is checked.</b> Results are compared with exact solutions, with theory or with independent Python programs. Each run lists its own checks under “Checked”.</p>
<p><b>The biology is simplified.</b> Most values are examples chosen for teaching. “How it works” says where every value comes from. A model that runs correctly can still be wrong about nature. When you and a model disagree, the model is not always right.</p>
<p><b>A good fit is not proof.</b> Different values, or even different models, can match the same data. <a href="run.html?m=mm-product&q=fit">Try it</a>: estimate one value, then all three, and watch the uncertainty grow.</p>
<p><b>Do not base medical or farming decisions on it.</b> It is made for research and learning.</p>
<h2>Your data stays with you</h2><p>Everything runs on your own computer. Your models and numbers are not sent anywhere. Your own model is remembered in this browser until you clear it.</p>
<h2>Read more</h2><p>The ideas behind the lab are explained in my free <a href="book.html">book</a>, from a first equation to research software.</p><h2>Use it and cite it</h2><p>The software is free under the MIT licence, and the <a href="https://github.com/chilperic/chilperic_ode_solver">source code</a> is on GitHub. To cite it: Foko Kuate, C. A. (2026). <i>FokoLab</i>, version ${version}. https://chilperic.github.io/chilperic_ode_solver/</p>
<h2 id="thanks">Thanks</h2>
<p><b>Leaves and evolution.</b> Jérémie Muller-Prokob (main collaborator), Yvonne Danisch (thesis work on implementation, model runs, validation and analysis), Antonio Rigueiro, Jonas Brass (hydraulics) and Martin J. Lercher (principal investigator).</p>
<p><b>Fatty acids.</b> Oliver Ebenhöh (doctoral supervisor), Adélaïde Raguin (co-supervisor) and Barbara M. Bakker.</p>
<p><b>T cells.</b> Wilfred Ndifon and Gisèle Mophou (supervisors), Maseim Bassis Kenmoe, Kristan Schneider and Martin Eichner (advice).</p>
<p><b>Support.</b> Heinrich Heine University Düsseldorf, CEPLAS, the Marie Skłodowska-Curie network PoLiMeR and the African Institute for Mathematical Sciences. The software, with any mistakes in it, is mine.</p>
<h2>Contact</h2><p>Found a mistake, or want to work together? <a href="https://chilperic.github.io/#contact">Write to me</a>.</p>`;
