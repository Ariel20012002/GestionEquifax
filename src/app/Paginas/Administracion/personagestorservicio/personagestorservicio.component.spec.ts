import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PersonagestorservicioComponent } from './personagestorservicio.component';

describe('PersonagestorservicioComponent', () => {
  let component: PersonagestorservicioComponent;
  let fixture: ComponentFixture<PersonagestorservicioComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PersonagestorservicioComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PersonagestorservicioComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
