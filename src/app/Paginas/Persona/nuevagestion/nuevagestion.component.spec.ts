import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NuevagestionComponent } from './nuevagestion.component';

describe('NuevagestionComponent', () => {
  let component: NuevagestionComponent;
  let fixture: ComponentFixture<NuevagestionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [NuevagestionComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NuevagestionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
