import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TipoleadComponent } from './tipolead.component';

describe('TipoleadComponent', () => {
  let component: TipoleadComponent;
  let fixture: ComponentFixture<TipoleadComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TipoleadComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TipoleadComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
