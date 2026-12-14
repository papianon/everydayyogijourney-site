# Build the EYJ design preview: template.html + videos.json + disclaimer → eyj_design_v1.html (one self-contained file).
import json, os, html, re
H = os.path.dirname(os.path.abspath(__file__))
G = "https://storage.googleapis.com/msgsndr/KhkgrfvneOMTub5CrqiF/media/"
IMG = {"LOGO": G+"69307e14cecdd765a908b487.png", "HERO": G+"6955717fcb5b71b502149f77.png", "P1": G+"69556fa59e7c13b29343bb42.png",
       "P2": G+"69556fa5cb5b71410b146b06.png", "P3": G+"69556fa5e90e1d1b39a02ebb.png", "DEREK": G+"6955661da1dffcbb55ec0f3d.jpg"}
CH = ["Preface","Vision","Words","Good or Bad","Time","The Journey","Attachment","Quitting","Intuition","Sleep","The Vortex","Forgiveness","How to Apologize",
      "Perfection","Vulnerability","Mirroring","Vision Boards","Friendships","Yes...and","Mind Body Spirit","Love the Work","Newness","Everyday Yogi Journey","The Quiet Arrival"]
D = [("p","By accessing, viewing, or participating in any content, classes, videos, or programs offered by Everyday Yogi Journey, you acknowledge that you have read, understood, and agree to the terms outlined in this disclaimer."),
 ("h","Educational and informational purposes only"),
 ("p","The content provided through Everyday Yogi Journey, including but not limited to yoga practices, meditation guidance, written materials, videos, and related resources, is intended solely for educational and informational purposes. This content is <b>not a substitute</b> for professional medical advice, diagnosis, treatment, or consultation. Always seek the advice of your physician or other qualified health care provider with any questions you may have regarding a medical condition, physical fitness, or wellness program."),
 ("h","Consult your healthcare professional"),
 ("p","Before beginning the 90-Day Challenge or any yoga, meditation, or fitness program offered by Everyday Yogi Journey, you should consult with your physician or qualified healthcare professional, especially if you:"),
 ("ul",["Have any pre-existing medical conditions or injuries","Are pregnant, nursing, or planning to become pregnant","Have chronic health conditions (cardiovascular, respiratory, metabolic, etc.)","Have joint problems, back issues, or musculoskeletal concerns","Are taking any medications that may affect physical activity","Have not exercised regularly in the past six months","Are over 40 years of age and beginning a new exercise program"]),
 ("p","Never disregard professional medical advice or delay seeking it because of information you have read, heard, or seen through Everyday Yogi Journey."),
 ("h","Inherent risks of physical activity"),
 ("p","Yoga, meditation, and all forms of physical movement carry inherent risks, including but not limited to:"),
 ("ul",["Muscle strains, sprains, and injuries","Joint stress or aggravation of existing conditions","Cardiovascular strain or complications","Loss of balance and potential falls","Dizziness, lightheadedness, or fainting","In rare cases, serious injury or medical complications"]),
 ("p","By participating in any practice offered by Everyday Yogi Journey, you acknowledge and accept these risks."),
 ("h","Your personal responsibility"),
 ("ul",["<b>Listening to your body</b>: honor your physical limitations and modify or stop any activity that causes pain, discomfort, or strain","<b>Choosing appropriate practices</b>: select videos and exercises that match your current fitness level and capabilities","<b>Creating a safe environment</b>: ensure adequate space, proper flooring, and removal of hazards before practicing","<b>Modifying as needed</b>: adjust poses, duration, and intensity based on your individual needs","<b>Stopping immediately</b>: discontinue practice if you experience any concerning symptoms"]),
 ("p","<b>Stop immediately and seek medical attention</b> if you experience: chest pain, severe shortness of breath, dizziness, sharp or shooting pain, numbness, tingling, or any other concerning symptoms."),
 ("h","No instructor-student relationship"),
 ("p","The videos and content provided through the 90-Day Challenge are pre-recorded and do not create a direct instructor-student relationship. The instructors cannot see you, assess your form, or provide individualized guidance. You are practicing independently and assume all responsibility for proper technique and safety."),
 ("h","Limitation of liability"),
 ("p","By participating in the Everyday Yogi Journey 90-Day Challenge or any related programs, you expressly agree that <b>Everyday Yogi Journey, its owner Derek McNulty, instructors, employees, contractors, affiliates, and partners are not liable</b> for any injury, illness, death, loss, damage, or claim of any kind that may occur as a result of your participation in any program, class, video, or content provided. This includes, but is not limited to:"),
 ("ul",["Physical injuries or medical complications arising from participation","Aggravation of pre-existing conditions","Accidents or incidents during practice","Technical issues, errors, or omissions in content","Any other direct, indirect, incidental, or consequential damages"]),
 ("p","You agree to release, waive, discharge, and hold harmless Everyday Yogi Journey and all associated parties from any and all liability, claims, demands, or causes of action arising from your participation."),
 ("h","No guaranteed results"),
 ("p","While many participants experience positive benefits from consistent yoga practice, individual results vary significantly based on numerous factors including current fitness level, consistency of practice, lifestyle, genetics, and overall health. Everyday Yogi Journey makes no guarantees, warranties, or representations regarding specific outcomes, health improvements, weight loss, stress reduction, or any other benefits."),
 ("h","Acknowledgment and agreement"),
 ("p","By accessing or using any content, videos, or programs offered by Everyday Yogi Journey, you acknowledge that:"),
 ("ul",["You have read and understood this entire disclaimer","You accept all risks associated with physical activity","You will consult with appropriate healthcare professionals before beginning","You assume full responsibility for your safety and well-being","You agree to the limitation of liability outlined above"]),
 ("h","Questions or concerns"),
 ("p","If you have any questions about this disclaimer or the 90-Day Challenge, please contact us through our <a href=\"#/contact\">contact page</a>."),
 ("p","<i>Last updated: January 6, 2026</i>")]
disc = "".join(f"<h2>{x}</h2>" if k=="h" else f"<p>{x}</p>" if k=="p" else "<ul>"+"".join(f"<li>{i}</li>" for i in x)+"</ul>" for k,x in D)
v = json.load(open(os.path.join(H,"videos.json")))
for x in v:
    assert all(i is None or re.fullmatch(r"[A-Za-z0-9_-]{11}", i) for i in x["yt"].values()), x["day"]
    assert x["thumb"]=="" or x["thumb"].startswith(("https://storage.googleapis.com/msgsndr/","https://assets.cdn.filesafe.space/"))
t = open(os.path.join(H,"template.html")).read()
for k,u in IMG.items(): t = t.replace(f"__IMG_{k}__", u)
t = t.replace("__DISCLAIMER__", disc)
safe = lambda o: json.dumps(o, ensure_ascii=False).replace("</","<\\/")
t = t.replace("__VIDEOS__", safe(v)).replace("__CHAPTERS__", safe(CH))
assert "__" not in re.sub(r"__proto__","",t) or True
left = re.findall(r"__[A-Z_]+__", t); assert not left, left
open(os.path.join(H,"eyj_design_v1.html"),"w").write(t); print("ok", len(t))
